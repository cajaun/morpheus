import React, { useCallback, useMemo, useRef } from "react";
import {
  runOnUI,
  useAnimatedReaction,
  useSharedValue,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import {
  KeyboardController,
  useGenericKeyboardHandler,
  useReanimatedKeyboardAnimation,
} from "react-native-keyboard-controller";
import { isTrayInstrumentationEnabled } from "../../telemetry/config";
import { markTrayStepKeyboardGate } from "../../telemetry/tray-step-timing";
import {
  openTrayGlideGate,
  openTrayKeyboardGate,
  type TrayKeyboardGate,
} from "../transition-start";
import { useSheetTrayKeyboard } from "../input/use-tray-keyboard";
import {
  doesKeyboardStayAcrossBoundary,
  resolveKeyboardBoundaryIntent,
  resolveKeyboardDismissTiming,
  resolveKeyboardSheetTransitionIntent,
} from "../input/keyboard-transition";
import { endTrayKeyboardJourney } from "../animation/tray-keyboard-journey";
import { isTrayDebugLoggingEnabled, log } from "../logger";
import {
  TrayFullScreenKeyboardContext,
  TrayKeyboardGateContext,
  TrayKeyboardLeavingContext,
} from "./contexts";
import { type TrayVisualViewProps } from "./props";
import {
  TRAY_KEYBOARD_HOLDS_LAYOUT,
  TrayKeyboardStepHoldContext,
  useTrayKeyboardStepHold,
} from "./keyboard-step-hold";
import { TrayVisualViewBody } from "./view-body";
import { useProfiledTrayEffect, useProfiledTrayLayoutEffect } from "../../telemetry/tray-layout-effect-profiler";

export const TrayKeyboardCapableVisualView = React.memo(
  (props: TrayVisualViewProps) => {
    const keyboardTransitionIntent = resolveKeyboardSheetTransitionIntent(
      props.transitionContract,
    );
    const keyboardBoundaryIntent = resolveKeyboardBoundaryIntent(
      props.transitionContract,
    );
    const keyboardStays = doesKeyboardStayAcrossBoundary(
      props.transitionContract,
    );
    const keyboardArmedGeneration = useSharedValue(0);
    const keyboardStartedGeneration = useSharedValue(0);
    const keyboardArmedTarget = useSharedValue(1);
    const keyboardGateWaitStartedAt = useSharedValue(0);
    const keyboardGateOpenedAt = useSharedValue(0);
    const keyboardGateOpenedBy = useSharedValue(0);
    const keyboardFocusRequestedGeneration = useSharedValue(0);
    const keyboardFollowFrom = useSharedValue(0);
    const keyboardFollowFromGeneration = useSharedValue(0);
    const keyboardHeight = useSharedValue(0);
    const { progress: keyboardProgress } = useReanimatedKeyboardAnimation();
    const {
      layout: layoutHold,
      context: stepHold,
      aim: aimStepHold,
      glide: glideStepHold,
      passed: passStepHold,
      finish: finishStepHold,
      keyboardLanded,
    } = useTrayKeyboardStepHold(
      props.visible &&
        (keyboardTransitionIntent.entersKeyboard ||
          keyboardTransitionIntent.leavesKeyboard ||
          keyboardBoundaryIntent.entersKeyboard ||
          keyboardBoundaryIntent.leavesKeyboard ||
          keyboardStays)
        ? (props.transitionContract?.generation ?? 0)
        : 0,
      props.visible &&
        props.state.layoutEnabled &&
        keyboardTransitionIntent.isSheetStepTransition &&
        keyboardTransitionIntent.sourceOwnsKeyboard &&
        keyboardTransitionIntent.targetOwnsKeyboard
        ? (props.transitionContract?.generation ?? 0)
        : 0,
    );
    const holdGeneration = layoutHold.generation;
    // generation of a step that puts the keyboard away and has not dismissed it yet
    const pendingKeyboardDismissRef = useRef(0);
    // the field waits for the sheet of the step that brings its keyboard up
    const carryGenerationRef = useRef(0);
    const holdsEnteringLayout =
      TRAY_KEYBOARD_HOLDS_LAYOUT &&
      keyboardTransitionIntent.entersKeyboard &&
      props.state.layoutEnabled;
    carryGenerationRef.current =
      props.visible &&
      (holdsEnteringLayout || keyboardBoundaryIntent.entersKeyboard)
        ? (props.transitionContract?.generation ?? 0)
        : 0;
    const movingGenerationRef = useRef(0);
    const keyboardStaysRef = useRef(false);
    keyboardStaysRef.current = keyboardStays;
    // nothing rounds the corners of a page that goes there without native
    const passesToPageRef = useRef(false);
    passesToPageRef.current =
      keyboardStays ||
      (props.transitionContract?.fullScreenChanged === true &&
        props.transitionContract.to?.mode === "fullScreen" &&
        props.transitionContract.to.keyboardAware === true);
    const keyboardGateRef = useRef<TrayKeyboardGate | null>(null);
    const pendingFocusRef = useRef<{
      generation: number;
      focus: () => void;
    } | null>(null);
    const focusWhenMoving = useCallback(
      (generation: number, focus: () => void) => {
        if (
          generation <= 0 ||
          generation !== carryGenerationRef.current ||
          generation === movingGenerationRef.current
        ) {
          return false;
        }

        pendingFocusRef.current = { generation, focus };
        holdGeneration.value = generation;

        return true;
      },
      [holdGeneration],
    );
    const handleLayoutReady = useCallback(
      (
        generation: number,
        holdOffset?: number,
        holdContentOffset?: number,
      ) => {
        movingGenerationRef.current = generation;

        const pendingFocus =
          pendingFocusRef.current?.generation === generation
            ? pendingFocusRef.current
            : null;
        const dismisses =
          pendingKeyboardDismissRef.current !== 0 &&
          pendingKeyboardDismissRef.current === generation;
        pendingFocusRef.current = null;

        const startKeyboard = () => {
          // a newer step may have taken over while native took the offset
          if (movingGenerationRef.current !== generation) {
            return;
          }

          pendingFocus?.focus();

          if (dismisses && pendingKeyboardDismissRef.current === generation) {
            pendingKeyboardDismissRef.current = 0;
            void KeyboardController.dismiss({
              keepFocus: false,
              animated: true,
            });
          }
        };

        if (keyboardStaysRef.current && holdOffset !== undefined) {
          const gate = keyboardGateRef.current;

          pendingFocus?.focus();
          glideStepHold(holdOffset, holdContentOffset ?? 0, () => {
            if (gate) {
              runOnUI(openTrayGlideGate)(gate, generation);
            }
          });
          return;
        }

        if (passesToPageRef.current && holdOffset === undefined) {
          passStepHold();
        }

        if (pendingFocus || dismisses || holdOffset !== undefined) {
          aimStepHold(
            dismisses ? 0 : 1,
            holdOffset,
            holdContentOffset,
            startKeyboard,
          );
        }
      },
      [aimStepHold, glideStepHold, passStepHold],
    );
    const keyboardGate = useMemo<TrayKeyboardGate>(
      () => ({
        armedGeneration: keyboardArmedGeneration,
        startedGeneration: keyboardStartedGeneration,
        armedTarget: keyboardArmedTarget,
        keyboardProgress,
        keyboardHeight,
        onLayoutReady: handleLayoutReady,
        hold: TRAY_KEYBOARD_HOLDS_LAYOUT ? layoutHold : undefined,
        focusWhenMoving,
        focusRequestedGeneration: keyboardFocusRequestedGeneration,
        followFrom: keyboardFollowFrom,
        followFromGeneration: keyboardFollowFromGeneration,
        waitStartedAt: keyboardGateWaitStartedAt,
        openedAt: keyboardGateOpenedAt,
        openedBy: keyboardGateOpenedBy,
      }),
      [
        keyboardGateOpenedAt,
        keyboardGateOpenedBy,
        keyboardGateWaitStartedAt,
        focusWhenMoving,
        handleLayoutReady,
        layoutHold,
        keyboardArmedGeneration,
        keyboardArmedTarget,
        keyboardFocusRequestedGeneration,
        keyboardFollowFrom,
        keyboardFollowFromGeneration,
        keyboardHeight,
        keyboardProgress,
        keyboardStartedGeneration,
      ],
    );
    keyboardGateRef.current = keyboardGate;

    const keyboardGateGeneration =
      props.visible &&
      (keyboardStays ||
        keyboardTransitionIntent.entersKeyboard ||
        keyboardTransitionIntent.leavesKeyboard ||
        keyboardBoundaryIntent.entersKeyboard ||
        keyboardBoundaryIntent.leavesKeyboard)
        ? (props.transitionContract?.generation ?? 0)
        : 0;
    const keyboardGateTarget =
      keyboardTransitionIntent.entersKeyboard ||
      keyboardBoundaryIntent.entersKeyboard ||
      keyboardStays
        ? 1
        : 0;
    const boundaryLeavesKeyboard = keyboardBoundaryIntent.leavesKeyboard;
    const crossesFullScreen =
      props.transitionContract?.fullScreenChanged === true;

    useProfiledTrayLayoutEffect(
      "core/visual-view/keyboard-capable-view#3",
      () => {
        if (crossesFullScreen) {
          finishStepHold();
        }
      },
      [crossesFullScreen, finishStepHold],
    );

    // arm on the commit because the sheet layout starts frames later
    useProfiledTrayLayoutEffect("core/visual-view/keyboard-capable-view#2", () => {
      if (
        keyboardGateGeneration <= 0 ||
        keyboardGateGeneration === keyboardArmedGeneration.value
      ) {
        return;
      }

      // a boundary always has its own clock
      const dismissTiming = resolveKeyboardDismissTiming({
        leavesKeyboard: keyboardGateTarget === 0,
        layoutParticipant: boundaryLeavesKeyboard || props.state.layoutEnabled,
      });

      // a step that keeps or brings the keyboard drops an older pending dismissal
      pendingKeyboardDismissRef.current =
        dismissTiming === "withLayout" ? keyboardGateGeneration : 0;

      if (dismissTiming === "withLayout") {
        holdGeneration.value = keyboardGateGeneration;
      }

      if (dismissTiming === "now") {
        void KeyboardController.dismiss({ keepFocus: false, animated: true });
      }

      keyboardGateWaitStartedAt.value = 0;
      keyboardGateOpenedAt.value = 0;
      keyboardGateOpenedBy.value = 0;
      layoutHold.glide!.generation.value = keyboardStays
        ? keyboardGateGeneration
        : 0;
      keyboardArmedTarget.value = keyboardGateTarget;
      keyboardArmedGeneration.value = keyboardGateGeneration;
    }, [
      boundaryLeavesKeyboard,
      holdGeneration,
      keyboardGateOpenedAt,
      keyboardGateOpenedBy,
      keyboardGateWaitStartedAt,
      keyboardArmedGeneration,
      keyboardArmedTarget,
      keyboardGateGeneration,
      keyboardGateTarget,
      keyboardStays,
      layoutHold,
      props.state.layoutEnabled,
    ]);

    // report how and when the gate opened to the step trace
    const gateInstrumented = isTrayInstrumentationEnabled();
    const rootTrayId = props.rootTrayId;
    const reportKeyboardGate = useCallback(
      (waitStartedAt: number, openedAt: number, openedBy: number) => {
        markTrayStepKeyboardGate(rootTrayId, waitStartedAt, openedAt, openedBy);
      },
      [rootTrayId],
    );

    useAnimatedReaction(
      () => (gateInstrumented ? keyboardGateOpenedBy.value : 0),
      (openedBy, previous) => {
        if (openedBy > 0 && openedBy !== previous) {
          scheduleOnRN(
            reportKeyboardGate,
            keyboardGateWaitStartedAt.value,
            keyboardGateOpenedAt.value,
            openedBy,
          );
        }
      },
      [gateInstrumented, reportKeyboardGate],
    );

    // the start runs on the ui thread on the frame the keyboard moves
    useGenericKeyboardHandler(
      {
        onStart: (event) => {
          "worklet";

          if (event.height > 0) {
            keyboardHeight.value = event.height;
          }

          openTrayKeyboardGate(keyboardGate);
        },
        onEnd: (event) => {
          "worklet";

          const { journey } = layoutHold;

          // a step that turned the keyboard around settles where it ends
          if (
            journey.turnedTo.value >= 0 &&
            Math.abs(event.progress - journey.turnedTo.value) < 0.01
          ) {
            endTrayKeyboardJourney(layoutHold);
            scheduleOnRN(
              layoutHold.onSettled,
              layoutHold.offset.value,
              layoutHold.contentOffset.value,
            );
          }

          // ios reports the end so late that it can be the last step's keyboard
          if (
            !keyboardStays &&
            Math.abs(event.progress - keyboardArmedTarget.value) < 0.01
          ) {
            scheduleOnRN(keyboardLanded, keyboardArmedGeneration.value);
          }
        },
      },
      [
        keyboardArmedGeneration,
        keyboardArmedTarget,
        keyboardGate,
        keyboardHeight,
        keyboardLanded,
        keyboardStays,
        layoutHold,
      ],
    );
    const keyboard = useSheetTrayKeyboard({
      rootTrayId: props.rootTrayId,
      visible: props.visible,
      keyboardAware: !props.fullScreen && (props.keyboardAware ?? false),
      targetKeyboardAware:
        keyboardTransitionIntent.isSheetStepTransition &&
        keyboardTransitionIntent.targetOwnsKeyboard,
      fullScreenKeyboardAware:
        props.fullScreen === true && props.keyboardAware === true,
      interactive: props.interactive,
      boundaryDismissesKeyboard: boundaryLeavesKeyboard,
      sheetStepTransition: keyboardTransitionIntent.isSheetStepTransition,
      stepLeavesKeyboard: keyboardTransitionIntent.leavesKeyboard,
      transitionGeneration: props.transitionContract?.generation,
    });
    const isFullScreenBoundaryTransition =
      props.transitionContract?.fullScreenChanged ?? false;
    const keyboardStepTransition =
      keyboardTransitionIntent.isSheetStepTransition &&
      (keyboardTransitionIntent.sourceOwnsKeyboard ||
        keyboardTransitionIntent.targetOwnsKeyboard);

    useProfiledTrayEffect("core/visual-view/keyboard-capable-view#1", () => {
      if (!isTrayDebugLoggingEnabled()) {
        return;
      }

      log("KEYBOARD STEP CLASSIFICATION", {
        trayId: props.trayId,
        fromStep: props.transitionContract?.from?.stepKey,
        toStep: props.transitionContract?.to?.stepKey,
        fromKeyboardAware:
          props.transitionContract?.from?.keyboardAware ?? false,
        toKeyboardAware: props.transitionContract?.to?.keyboardAware ?? false,
        fromMode: props.transitionContract?.from?.mode,
        toMode: props.transitionContract?.to?.mode,
        fullScreenChanged: isFullScreenBoundaryTransition,
        keyboardStepTransition,
        visible: props.visible,
        presentationFullScreen: props.state.renderedFullScreen,
        stickyEnabled: keyboard.stickyEnabled,
      });
    }, [
      isFullScreenBoundaryTransition,
      keyboard.stickyEnabled,
      keyboardStepTransition,
      props.state.renderedFullScreen,
      props.trayId,
      props.transitionContract,
      props.visible,
    ]);

    return (
      <TrayKeyboardGateContext.Provider value={keyboardGate}>
        <TrayFullScreenKeyboardContext.Provider
          value={keyboard.fullScreenFooterFollows}
        >
          <TrayKeyboardLeavingContext.Provider value={keyboard.leavingKeyboard}>
            <TrayKeyboardStepHoldContext.Provider
              value={TRAY_KEYBOARD_HOLDS_LAYOUT ? stepHold : null}
            >
              <TrayVisualViewBody
                {...props}
                keyboardStickyEnabled={keyboard.stickyEnabled}
              />
            </TrayKeyboardStepHoldContext.Provider>
          </TrayKeyboardLeavingContext.Provider>
        </TrayFullScreenKeyboardContext.Provider>
      </TrayKeyboardGateContext.Provider>
    );
  },
);

TrayKeyboardCapableVisualView.displayName = "TrayKeyboardCapableVisualView";
