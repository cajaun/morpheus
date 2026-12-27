import React, { useCallback, useContext, useRef, useState } from "react";
import { Animated as RNAnimated } from "react-native";
import Animated from "react-native-reanimated";
import { useProfiledTrayLayoutEffect } from "../../../telemetry/tray-layout-effect-profiler";
import {
  TrayKeyboardBoundaryContext,
  TrayShellTransitionContext,
} from "../contexts";
import {
  TRAY_LIFTS_NOTHING,
  TRAY_LIFTS_SHEET,
  TrayKeyboardLiftSwitchContext,
  type TrayKeyboardLiftMode,
} from "../keyboard-lift-switch";
import { useTrayKeyboardMotion } from "../keyboard-motion";
import { TrayKeyboardRoomSwitchContext } from "../keyboard-room-switch";
import { TrayKeyboardStepHoldContext } from "../keyboard-step-hold";
import {
  TrayKeyboardContentOffsetContext,
  TrayKeyboardHeldBackContext,
  TrayKeyboardKeptLiftContext,
  TrayKeyboardOverlapContext,
  TrayKeyboardSheetContext,
  TrayKeyboardStepOffsetContext,
} from "./contexts";
import { styles, translate } from "./styles";
import { useTrayKeyboardClipStyles } from "./use-clip-styles";
import { useTrayKeyboardKeptLift } from "./use-kept-lift";
import { useTrayKeyboardLiftNodes } from "./use-lift-nodes";
import { MOST_KEPT, useTrayKeyboardOffsetFold } from "./use-offset-fold";
import { useTrayKeyboardSheetRoom } from "./use-sheet-room";

// a tall sheet keeps its size while the keyboard lifts its bottom edge and the rest is held back
export const TrayKeyboardFitRegion = ({
  enabled,
  liftMode = enabled ? TRAY_LIFTS_SHEET : TRAY_LIFTS_NOTHING,
  closeHoldId,
  visible = true,
  children,
}: {
  enabled: boolean;
  liftMode?: TrayKeyboardLiftMode;
  // the tray's id while it can close held on the keyboard
  closeHoldId?: string;
  visible?: boolean;
  children: React.ReactNode;
}) => {
  const motion = useTrayKeyboardMotion();
  const boundary = useContext(TrayKeyboardBoundaryContext);
  const stepHold = useContext(TrayKeyboardStepHoldContext);
  const {
    sheet,
    room,
    roomRef,
    roomSwitch,
    roomChangeRef,
    roomBackRef,
    keyboardHeightRef,
    heldRef,
    tall,
    overlap,
  } = useTrayKeyboardSheetRoom({
    enabled,
    visible,
    closeHoldId,
    boundary,
    stepHold,
    motion,
  });
  const boundaryClock = useContext(
    TrayShellTransitionContext,
  )?.trayTransitionStart;
  const liftSwitch = useContext(TrayKeyboardLiftSwitchContext);
  const keptLift = useTrayKeyboardKeptLift({
    enabled,
    boundary,
    boundaryClock,
    stepHold,
    keyboardHeightRef,
    roomRef,
  });
  // the clip hangs on the sheet's lift and stays at the shell's bottom edge
  const [clipKept] = useState(() => new RNAnimated.Value(0));
  // the parts of the two that are off the switch
  const keptBaseRef = useRef(0);
  const clipBaseRef = useRef(0);
  const follows = enabled || heldRef.current;
  const { heldBack, clipMoves, stepOffset, contentOffset } =
    useTrayKeyboardLiftNodes({
      motion,
      room,
      roomSwitch,
      liftSwitch,
      clipKept,
      stepHold,
      follows,
    });
  const glide = stepHold?.layout?.glide;
  const clipGlideRef = stepHold?.clipGlideRef;

  // the boundary reads this as it starts
  useProfiledTrayLayoutEffect(
    "core/visual-view/keyboard-fit#6",
    () => {
      if (clipGlideRef) {
        clipGlideRef.current = {
          value: clipKept,
          to: keptLift.clipTo - clipBaseRef.current,
        };
      }

      if (glide && keptLift.from !== keptLift.to) {
        glide.shift.value = keptLift.to - keptLift.from;
        glide.shiftGeneration.value = keptLift.generation;
      }
    },
    [clipGlideRef, clipKept, glide, keptLift],
  );

  const switchLift = useCallback(
    () =>
      liftSwitch?.set(
        liftMode,
        keptLift.to - keptBaseRef.current,
        keptLift.clipTo - clipBaseRef.current,
      ),
    [keptLift.clipTo, keptLift.to, liftMode, liftSwitch],
  );

  // the one write that switches everything
  useProfiledTrayLayoutEffect(
    "core/visual-view/keyboard-fit#7",
    () => {
      // a tray closing on the keyboard keeps its place and catches up if it opens again
      if (!heldRef.current) {
        switchLift();
      }
    },
    [heldRef, switchLift, visible],
  );

  // cuts the sheet along the raised bottom edge
  const clips =
    stepHold?.moving === true ||
    (follows &&
      tall &&
      // with the keyboard staying up the shell brings its own bottom edge along
      !(boundary.stays && boundary.moving) &&
      (stepHold !== null || !boundary.moving));

  useProfiledTrayLayoutEffect(
    "core/visual-view/keyboard-fit#11",
    () => {
      if (
        clips ||
        heldRef.current ||
        Math.abs(keptLift.clipTo - clipBaseRef.current) <= MOST_KEPT
      ) {
        return;
      }

      // the two moves around a clip that is off cancel out so both start over
      clipBaseRef.current = keptLift.clipTo;

      if (clipGlideRef?.current) {
        clipGlideRef.current.to = 0;
      }

      clipKept.setValue(0);
      switchLift();
    },
    [clipGlideRef, clipKept, clips, heldRef, keptLift.clipTo, switchLift],
  );

  useTrayKeyboardOffsetFold({
    stepHold,
    keptTo: keptLift.to,
    keptBaseRef,
    roomBackRef,
    heldRef,
    onFolded: useCallback(
      (kept, roomBack) => {
        keptBaseRef.current += kept;
        roomBackRef.current -= roomBack;
        switchLift();
        roomSwitch.set(roomChangeRef.current, roomBackRef.current);
      },
      [roomBackRef, roomChangeRef, roomSwitch, switchLift],
    ),
  });
  const { clipDragStyle, contentDragStyle } = useTrayKeyboardClipStyles(
    clips,
    boundary,
    boundaryClock,
  );

  return (
    <TrayKeyboardSheetContext.Provider value={sheet}>
      <TrayKeyboardRoomSwitchContext.Provider value={roomSwitch}>
        <TrayKeyboardKeptLiftContext.Provider value={keptLift}>
          <TrayKeyboardHeldBackContext.Provider value={heldBack}>
            <TrayKeyboardOverlapContext.Provider value={overlap}>
              <TrayKeyboardStepOffsetContext.Provider value={stepOffset}>
                <TrayKeyboardContentOffsetContext.Provider
                  value={contentOffset}
                >
                  <Animated.View
                    collapsable={false}
                    pointerEvents="box-none"
                    style={[styles.fill, clipDragStyle]}
                  >
                    <RNAnimated.View
                      collapsable={false}
                      pointerEvents="box-none"
                      // the two moves cancel out so they stay attached and switching the clip on or off moves nothing
                      style={[
                        clips ? styles.clip : styles.fill,
                        translate(clipMoves.drop),
                      ]}
                    >
                      <RNAnimated.View
                        collapsable={false}
                        pointerEvents="box-none"
                        style={[
                          clips ? styles.clipContent : styles.fill,
                          translate(clipMoves.rise),
                        ]}
                      >
                        <Animated.View
                          collapsable={false}
                          pointerEvents="box-none"
                          style={[styles.fill, contentDragStyle]}
                        >
                          {children}
                        </Animated.View>
                      </RNAnimated.View>
                    </RNAnimated.View>
                  </Animated.View>
                </TrayKeyboardContentOffsetContext.Provider>
              </TrayKeyboardStepOffsetContext.Provider>
            </TrayKeyboardOverlapContext.Provider>
          </TrayKeyboardHeldBackContext.Provider>
        </TrayKeyboardKeptLiftContext.Provider>
      </TrayKeyboardRoomSwitchContext.Provider>
    </TrayKeyboardSheetContext.Provider>
  );
};
