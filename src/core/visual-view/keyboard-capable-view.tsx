import React, { useCallback, useMemo, useRef } from "react";
import { useAnimatedReaction, useSharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import {
  KeyboardController,
  useGenericKeyboardHandler,
  useReanimatedKeyboardAnimation,
} from "react-native-keyboard-controller";
import { isTrayInstrumentationEnabled } from "../../telemetry/config";
import { markTrayStepKeyboardGate } from "../../telemetry/tray-step-timing";
import {
  openTrayKeyboardGate,
  type TrayKeyboardGate,
} from "../transition-start";
import { useSheetTrayKeyboard } from "../input/use-tray-keyboard";
import {
  doesKeyboardCarryBoundary,
  resolveKeyboardBoundaryIntent,
  resolveKeyboardDismissTiming,
  resolveKeyboardSheetTransitionIntent,
} from "../input/keyboard-transition";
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
      finish: finishStepHold,
      keyboardLanded,
    } = useTrayKeyboardStepHold(
      props.visible &&
        (keyboardTransitionIntent.entersKeyboard ||
          keyboardTransitionIntent.leavesKeyboard ||
          ((keyboardBoundaryIntent.entersKeyboard ||
            keyboardBoundaryIntent.leavesKeyboard) &&
            doesKeyboardCarryBoundary(props.transitionContract)))
        ? (props.transitionContract?.generation ?? 0)
        : 0,
    );
    const holdGeneration = layoutHold.generation;
    // generation of a step that puts the keyboard away and has not dismissed it yet
    const pendingKeyboardDismissRef = useRef(0);
    // a step that brings up the keyboard with its sheet, across the fullscreen boundary or on iOS from sheet to sheet, and the field waiting for that sheet
    const carryGenerationRef = useRef(0);
    const holdsEnteringLayout =
      TRAY_KEYBOARD_HOLDS_LAYOUT &&
      keyboardTransitionIntent.entersKeyboard &&
      props.state.layoutEnabled;
    carryGenerationRef.current =
      props.visible &&
      (holdsEnteringLayout ||
        (keyboardBoundaryIntent.entersKeyboard &&
          doesKeyboardCarryBoundary(props.transitionContract)))
        ? (props.transitionContract?.generation ?? 0)
        : 0;
    const movingGenerationRef = useRef(0);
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

        if (pendingFocus || dismisses || holdOffset !== undefined) {
          aimStepHold(
            dismisses ? 0 : 1,
            holdOffset,
            holdContentOffset,
            startKeyboard,
          );
        }
      },
      [aimStepHold],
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
    const keyboardGateGeneration =
      props.visible &&
      (keyboardTransitionIntent.entersKeyboard ||
        keyboardTransitionIntent.leavesKeyboard ||
        keyboardBoundaryIntent.entersKeyboard ||
        keyboardBoundaryIntent.leavesKeyboard)
        ? (props.transitionContract?.generation ?? 0)
        : 0;
    const keyboardGateTarget =
      keyboardTransitionIntent.entersKeyboard ||
      keyboardBoundaryIntent.entersKeyboard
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

    // arm on the step commit, the sheet layout starts frames later so the gate is armed before any check
    useProfiledTrayLayoutEffect("core/visual-view/keyboard-capable-view#2", () => {
      if (
        keyboardGateGeneration <= 0 ||
        keyboardGateGeneration === keyboardArmedGeneration.value
      ) {
        return;
      }

      // the shell's layout participant exists exactly when sheet layout animation is on, see shell.tsx, a boundary always has its own clock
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

    // the keyboard start runs on the UI thread on the frame it moves, the frame sheet and content start on too
    useGenericKeyboardHandler(
      {
        onStart: (event) => {
          "worklet";

          if (event.height > 0) {
            keyboardHeight.value = event.height;
          }

          openTrayKeyboardGate(keyboardGate);
        },
        onEnd: () => {
          "worklet";

          scheduleOnRN(keyboardLanded);
        },
      },
      [keyboardGate, keyboardHeight, keyboardLanded],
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
