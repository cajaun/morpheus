// a sheet too tall for the space above the keyboard keeps its size, its bottom edge and footer ride the keyboard while the rest is held back, so the content between them gets shorter, every move is native driven inside the keyboard's own animation and nothing lays out, so the top edge cannot drift from the bottom one
import React, {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Animated as RNAnimated,
  Easing as RNEasing,
  StyleSheet,
  View,
  type ViewProps,
  type ViewStyle,
} from "react-native";
import {
  KeyboardController,
  KeyboardEvents,
} from "react-native-keyboard-controller";
import Animated, {
  useAnimatedStyle,
  type SharedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  useProfiledTrayEffect,
  useProfiledTrayLayoutEffect,
} from "../../telemetry/tray-layout-effect-profiler";
import { registerTrayKeyboardCloseHold } from "../keyboard-close-hold";
import {
  ABSOLUTE_FILL,
  BORDER_RADIUS,
  HORIZONTAL_MARGIN,
  MORPH_LAYOUT_DURATION,
  SCREEN_HEIGHT,
  SHEET_EASING_POINTS,
  TRAY_KEYBOARD_GAP,
  TRAY_KEYBOARD_TOP_GAP,
} from "../constants";
import { resolveBoundaryProgress } from "../animation/frame-style-math";
import {
  resolveTrayKeyboardRoomBack,
  TRAY_KEYBOARD_MAX_TRAVEL,
} from "../animation/tray-keyboard-room";
import { resolveTrayKeyboardHeldTop } from "../animation/with-tray-keyboard-hold";
import type { TrayKeyboardLayoutHold } from "../transition/keyboard-gate";
import {
  TrayDragOffsetContext,
  TrayKeyboardBoundaryContext,
  TrayKeyboardLeavingContext,
  TrayShellTransitionContext,
} from "./contexts";
import type { TrayTransitionStart } from "../transition-start";
import { useTrayKeyboardMotion } from "./keyboard-motion";
import {
  TRAY_LIFTS_NOTHING,
  TRAY_LIFTS_SHEET,
  TrayKeyboardLiftSwitchContext,
  type TrayKeyboardLiftMode,
} from "./keyboard-lift-switch";
import {
  TrayKeyboardRoomSwitchContext,
  useTrayKeyboardRoomSwitch,
} from "./keyboard-room-switch";
import { TrayKeyboardStepHoldContext } from "./keyboard-step-hold";

export { TRAY_KEYBOARD_MAX_TRAVEL };
// with the keyboard down the clip rests just outside the sheet's own rounded edge, so the two never draw the same corner twice
const CLIP_REST_DROP = 1;

// the space a sheet can rise before its top edge reaches the keyboard limit, negative only for a sheet already past it
export const resolveTrayKeyboardRoom = (
  sheetHeight: number,
  safeAreaTop: number,
) =>
  SCREEN_HEIGHT -
  HORIZONTAL_MARGIN -
  sheetHeight -
  safeAreaTop -
  TRAY_KEYBOARD_TOP_GAP;

// how much of a sheet's content the raised footer covers, 0 when the whole sheet fits
export const resolveTrayKeyboardOverlap = (
  keyboardHeight: number,
  room: number,
) =>
  keyboardHeight <= 0
    ? 0
    : Math.max(0, keyboardHeight - TRAY_KEYBOARD_GAP - room);

// moves the sheet back down against the region that lifts everything, null outside a keyboard-capable tray
export const TrayKeyboardHeldBackContext =
  createContext<RNAnimated.AnimatedInterpolation<number> | null>(null);

// carries the sheet between two steps' heights as the keyboard moves
const TrayKeyboardStepOffsetContext =
  createContext<RNAnimated.AnimatedInterpolation<number> | null>(null);

// the same for what is inside the sheet, across a fullscreen boundary
const TrayKeyboardContentOffsetContext =
  createContext<RNAnimated.AnimatedInterpolation<number> | null>(null);

// a fullscreen shell never moves for the keyboard and a sheet sits above it, a step between the two with the keyboard up switches that lift on or off at once, the same native value takes it back, and the boundary gives it to the sheet as it moves
type TrayKeyboardKeptLift = {
  // whether the sheet was lifted when this was worked out
  follows: boolean;
  // the boundary that moves the offset over
  generation: number;
  // what was taken back before that boundary and what is from it on, the clock moves the sheet by the difference and the last value stays, so nothing changes hands as it lands
  from: number;
  to: number;
};

const TrayKeyboardKeptLiftContext = createContext<TrayKeyboardKeptLift | null>(
  null,
);

const resolveKeptLift = (
  lift: TrayKeyboardKeptLift | null,
  clock: TrayTransitionStart | undefined,
  hold: TrayKeyboardLayoutHold | undefined,
) => {
  "worklet";

  if (lift === null) {
    return 0;
  }

  if (
    lift.from !== lift.to &&
    clock?.generation === lift.generation &&
    resolveTrayKeyboardHeldTop(hold) !== null
  ) {
    // the shell's native offset makes up for it until both land
    return lift.from;
  }

  if (
    lift.from === lift.to ||
    !clock?.morphProgress ||
    clock.generation !== lift.generation
  ) {
    return lift.to;
  }

  return (
    lift.from +
    (lift.to - lift.from) *
      resolveBoundaryProgress(
        clock.morphProgress.value,
        clock.generation,
        clock.startedGeneration.value,
        clock.layoutStartedGeneration.value,
        clock.completedGeneration.value,
        clock.fullScreenChanged,
      )
  );
};

// the footer's backing rises about a point short of the full lift, so it reaches past the clip and no sliver of the list shows between the two
const BACKING_LIFT = 0.995;

export type TrayKeyboardSheet = {
  // the height native layout gave the sheet, a height it is only expected to get would move it before it resizes
  reportSheetHeight: (height: number) => void;
  // whether the keyboard covers part of the sheet right now, content that gets shorter then, like search results, leaves the sheet as it is
  holdsHeight: () => boolean;
  // measures the content again, called once the keyboard is gone
  remeasureRef: { current: (() => void) | null };
};

// stable, so measuring never re-renders for the keyboard
export const TrayKeyboardSheetContext =
  createContext<TrayKeyboardSheet | null>(null);

// what a scroll view adds to its bottom inset so its last row clears the raised footer
export const TrayKeyboardOverlapContext = createContext(0);

// how far the shell's sides and bottom edge are from the screen's, a style passes the clock in itself, Reanimated never sees what a style reads through a function that closes over it
const resolveShellInset = (
  clock: TrayTransitionStart | undefined,
  fromFullScreen: boolean,
  toFullScreen: boolean,
) => {
  "worklet";

  const from = fromFullScreen ? 0 : HORIZONTAL_MARGIN;
  const to = toFullScreen ? 0 : HORIZONTAL_MARGIN;

  if (from === to || !clock?.morphProgress) {
    return to;
  }

  return (
    from +
    (to - from) *
      resolveBoundaryProgress(
        clock.morphProgress.value,
        clock.generation,
        clock.startedGeneration.value,
        clock.layoutStartedGeneration.value,
        clock.completedGeneration.value,
        clock.fullScreenChanged,
      )
  );
};

const translate = (
  value: RNAnimated.AnimatedInterpolation<number> | RNAnimated.AnimatedNode,
) => ({ transform: [{ translateY: value }] }) as unknown as ViewStyle;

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
  const { top: safeAreaTop } = useSafeAreaInsets();
  const { height, progress, hold, release } = useTrayKeyboardMotion();
  const boundary = useContext(TrayKeyboardBoundaryContext);
  const boundaryMovingRef = useRef(boundary.moving);
  boundaryMovingRef.current = boundary.moving;
  const roomRef = useRef(TRAY_KEYBOARD_MAX_TRAVEL);
  const [room] = useState(() => new RNAnimated.Value(TRAY_KEYBOARD_MAX_TRAVEL));
  const roomSwitch = useTrayKeyboardRoomSwitch();
  // the part of the room that sits on the switch
  const roomChangeRef = useRef(0);
  const stepHold = useContext(TrayKeyboardStepHoldContext);
  const roomShift = stepHold?.layout?.room;
  const roomStepRef = stepHold?.roomStepRef;
  // the step that went without its layout animation, and the height it reported meanwhile
  const skippedStepRef = useRef(0);
  const reportedHeightRef = useRef<number | null>(null);
  const keyboardHeightRef = useRef(0);
  // fully up, the only time its values are known to be at their end
  const keyboardShownRef = useRef(false);
  // closing at the size the keyboard left it
  const heldRef = useRef(false);
  const [tall, setTall] = useState(false);
  const [overlap, setOverlap] = useState(0);
  const enabledRef = useRef(enabled);
  enabledRef.current = enabled;
  const leavingRef = useRef(false);
  leavingRef.current = useContext(TrayKeyboardLeavingContext);
  // the next step's room, waiting for the keyboard to be gone
  const pendingRoomRef = useRef<number | null>(null);

  const syncOverlap = useCallback(() => {
    if (heldRef.current) {
      return;
    }

    setOverlap(
      enabledRef.current
        ? resolveTrayKeyboardOverlap(keyboardHeightRef.current, roomRef.current)
        : 0,
    );
  }, []);

  const reportSheetHeight = useCallback(
    (sheetHeight: number) => {
      if (heldRef.current) {
        return;
      }

      // sheets with room to spare share one value, so an ordinary step change does nothing here
      const next = Math.min(
        TRAY_KEYBOARD_MAX_TRAVEL,
        resolveTrayKeyboardRoom(sheetHeight, safeAreaTop),
      );

      pendingRoomRef.current = null;

      if (Math.abs(next - roomRef.current) <= 0.5) {
        return;
      }

      const keyboardVisible = KeyboardController.isVisible();
      const roomStep = roomStepRef?.current ?? 0;

      if (
        keyboardVisible &&
        roomShift &&
        roomStep > 0 &&
        roomStep !== skippedStepRef.current
      ) {
        // the sheet's layout animation brings the room along, or says that it does not
        reportedHeightRef.current = sheetHeight;
        return;
      }

      if (keyboardVisible && leavingRef.current) {
        // the held distance already shrinks to nothing with the keyboard, changing it as well would move the sheet before the step starts
        pendingRoomRef.current = next;
        return;
      }

      roomRef.current = next;
      if (roomShift) {
        roomShift.room.value = next;
      }

      const value = next - roomChangeRef.current;

      if (keyboardVisible) {
        // the sheet resizes on its own curve with the keyboard up, so the held distance changes on the same one
        RNAnimated.timing(room, {
          toValue: value,
          duration: MORPH_LAYOUT_DURATION,
          easing: RNEasing.bezier(...SHEET_EASING_POINTS),
          useNativeDriver: true,
        }).start();
      } else {
        room.setValue(value);
      }

      setTall(next < TRAY_KEYBOARD_MAX_TRAVEL);
      syncOverlap();
    },
    [room, roomShift, roomStepRef, safeAreaTop, syncOverlap],
  );

  const roomHandlersRef = stepHold?.roomHandlersRef;

  useProfiledTrayLayoutEffect("core/visual-view/keyboard-fit#8", () => {
    if (!roomHandlersRef || !roomShift) {
      return;
    }

    roomShift.safeAreaTop.value = safeAreaTop;
    roomHandlersRef.current = {
      shifted: (next, change, back) => {
        roomRef.current = next;
        roomChangeRef.current = change;
        reportedHeightRef.current = null;
        // the two parts of it cancel out, the sheet takes its way on its own clock
        roomSwitch.set(change, back);
        // a sheet that gets short reaches past its raised edge until it has landed
        setTall((last) => last || next < TRAY_KEYBOARD_MAX_TRAVEL);
        syncOverlap();
      },
      landed: () => setTall(roomRef.current < TRAY_KEYBOARD_MAX_TRAVEL),
      skipped: () => {
        skippedStepRef.current = roomStepRef?.current ?? 0;

        if (reportedHeightRef.current !== null) {
          const height = reportedHeightRef.current;
          reportedHeightRef.current = null;
          reportSheetHeight(height);
        }
      },
    };

    return () => {
      roomHandlersRef.current = null;
    };
  }, [
    reportSheetHeight,
    roomHandlersRef,
    roomShift,
    roomStepRef,
    roomSwitch,
    safeAreaTop,
    syncOverlap,
  ]);

  const remeasureRef = useRef<(() => void) | null>(null);
  const sheet = useMemo<TrayKeyboardSheet>(
    () => ({
      reportSheetHeight,
      holdsHeight: () =>
        enabledRef.current &&
        resolveTrayKeyboardOverlap(keyboardHeightRef.current, roomRef.current) >
          0,
      remeasureRef,
    }),
    [reportSheetHeight],
  );

  useProfiledTrayEffect("core/visual-view/keyboard-fit#1", () => {
    const show = KeyboardEvents.addListener("keyboardWillShow", (event) => {
      keyboardHeightRef.current = event.height;
      syncOverlap();
    });
    const hide = KeyboardEvents.addListener("keyboardWillHide", () => {
      keyboardHeightRef.current = 0;
      keyboardShownRef.current = false;
      syncOverlap();
    });
    const shown = KeyboardEvents.addListener("keyboardDidShow", () => {
      keyboardShownRef.current = true;
    });
    // a sheet held at its height through a search fits its content again
    const hidden = KeyboardEvents.addListener("keyboardDidHide", () => {
      if (heldRef.current) {
        return;
      }

      const pending = pendingRoomRef.current;

      if (pending !== null) {
        // nothing is held with the keyboard down, so this moves nothing
        pendingRoomRef.current = null;
        roomRef.current = pending;
        if (roomShift) {
          roomShift.room.value = pending;
        }
        room.setValue(pending - roomChangeRef.current);
        setTall(pending < TRAY_KEYBOARD_MAX_TRAVEL);
      }

      remeasureRef.current?.();
    });

    return () => {
      show.remove();
      hide.remove();
      shown.remove();
      hidden.remove();
    };
  }, [room, roomShift, syncOverlap]);

  // enabling happens on step changes, the keyboard may already be up
  useProfiledTrayEffect("core/visual-view/keyboard-fit#2", syncOverlap, [
    enabled,
    syncOverlap,
  ]);

  // a sheet on its way out of fullscreen is told the height it is heading for, its own changes every frame
  useProfiledTrayLayoutEffect("core/visual-view/keyboard-fit#3", () => {
    if (boundary.sheetHeight !== null) {
      reportSheetHeight(boundary.sheetHeight);
    }
  }, [boundary.sheetHeight, reportSheetHeight]);

  useProfiledTrayLayoutEffect("core/visual-view/keyboard-fit#4", () => {
    if (closeHoldId === undefined) {
      return;
    }

    return registerTrayKeyboardCloseHold(closeHoldId, {
      holds: () =>
        !heldRef.current &&
        keyboardShownRef.current &&
        !boundaryMovingRef.current &&
        sheet.holdsHeight(),
      hold: () => {
        heldRef.current = true;
        hold(keyboardHeightRef.current, () => {
          void KeyboardController.dismiss({ keepFocus: false, animated: true });
        });

        return Math.max(0, roomRef.current);
      },
    });
  }, [closeHoldId, hold, sheet]);

  // a tray opened again before its close finished starts from the keyboard as it is
  useProfiledTrayLayoutEffect("core/visual-view/keyboard-fit#5", () => {
    if (visible && heldRef.current) {
      heldRef.current = false;
      release();
      syncOverlap();
    }
  }, [release, syncOverlap, visible]);

  const boundaryClock = useContext(TrayShellTransitionContext)
    ?.trayTransitionStart;
  const liftSwitch = useContext(TrayKeyboardLiftSwitchContext);
  const [keptLift, setKeptLift] = useState<TrayKeyboardKeptLift>({
    follows: enabled,
    generation: 0,
    from: 0,
    to: 0,
  });

  if (keptLift.follows !== enabled) {
    // how far the switch moves the sheet right now
    const lifted =
      boundary.stays && stepHold !== null && keyboardHeightRef.current > 0
        ? // the switch takes whole points
          Math.round(
            Math.min(
              keyboardHeightRef.current - TRAY_KEYBOARD_GAP,
              roomRef.current,
            ),
          )
        : 0;

    setKeptLift({
      follows: enabled,
      generation: boundaryClock?.generation ?? 0,
      from: keptLift.to,
      to: keptLift.to + (enabled ? lifted : -lifted),
    });
  }

  // where the clip has got to between the two, it hangs on the same lift as the sheet and stays at the shell's bottom edge
  const [clipKept] = useState(() => new RNAnimated.Value(0));

  const follows = enabled || heldRef.current;
  const sheetShare = liftSwitch?.sheet;
  // the switch does this on its own value, new nodes for it would leave the sheet standing where it was until they reach native
  const holdsBack = sheetShare ? true : follows;
  const nodes = useMemo(() => {
    // the region's lift is the keyboard's height less the gap, the sheet keeps only its room of it, both grow with the keyboard so the top edge glides to its limit instead of stopping short
    const lift = RNAnimated.add(
      RNAnimated.multiply(height, -1),
      RNAnimated.multiply(progress, -TRAY_KEYBOARD_GAP),
    );
    const heldBack = RNAnimated.subtract(
      lift,
      RNAnimated.multiply(
        progress,
        RNAnimated.add(
          room,
          roomSwitch.room as RNAnimated.AnimatedInterpolation<number>,
        ),
      ),
    ).interpolate({
      inputRange: [0, SCREEN_HEIGHT],
      outputRange: [0, SCREEN_HEIGHT],
      extrapolateLeft: "clamp",
      extrapolateRight: "extend",
    });
    // iOS jumps the keyboard's values to their end and animates the views there on its own curve, so every offset here travels straight from its resting value to its raised one, a step at some point along the way would be smoothed over the whole travel
    const clipDrop = progress.interpolate({
      inputRange: [0, 1],
      outputRange: [CLIP_REST_DROP, 0],
    });

    return {
      heldBack: sheetShare
        ? (RNAnimated.multiply(
            heldBack,
            sheetShare as RNAnimated.AnimatedInterpolation<number>,
          ) as unknown as RNAnimated.AnimatedInterpolation<number>)
        : holdsBack
          ? heldBack
          : heldBack.interpolate({ inputRange: [0, 1], outputRange: [0, 0] }),
      clipDrop,
    };
  }, [height, holdsBack, progress, room, roomSwitch, sheetShare]);
  const clipMoves = useMemo(() => {
    const drop = liftSwitch
      ? RNAnimated.add(
          nodes.clipDrop,
          RNAnimated.subtract(
            liftSwitch.kept as RNAnimated.AnimatedInterpolation<number>,
            clipKept,
          ),
        )
      : nodes.clipDrop;

    return { drop, rise: RNAnimated.multiply(drop, -1) };
  }, [clipKept, liftSwitch, nodes]);
  const glide = stepHold?.layout?.glide;
  const clipGlideRef = stepHold?.clipGlideRef;

  // the boundary reads this as it starts
  useProfiledTrayLayoutEffect("core/visual-view/keyboard-fit#6", () => {
    if (clipGlideRef) {
      clipGlideRef.current = { value: clipKept, to: keptLift.to };
    }

    if (glide && keptLift.from !== keptLift.to) {
      glide.shift.value = keptLift.to - keptLift.from;
      glide.shiftGeneration.value = keptLift.generation;
    }
  }, [clipGlideRef, clipKept, glide, keptLift]);

  // the one write that switches everything, none of the views involved changes
  useProfiledTrayLayoutEffect("core/visual-view/keyboard-fit#7", () => {
    // a tray closing held on the keyboard keeps its place, it catches up if it opens again
    if (!heldRef.current) {
      liftSwitch?.set(liftMode, keptLift.to);
    }
  }, [keptLift.to, liftMode, liftSwitch, visible]);

  const stepOffset = useMemo(
    () =>
      stepHold
        ? RNAnimated.add(
            RNAnimated.multiply(stepHold.up, progress),
            RNAnimated.multiply(
              stepHold.down,
              RNAnimated.subtract(1, progress),
            ),
          )
        : null,
    [progress, stepHold?.down, stepHold?.up], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const contentOffset = useMemo(
    () =>
      stepHold
        ? RNAnimated.add(
            RNAnimated.multiply(stepHold.contentUp, progress),
            RNAnimated.multiply(
              stepHold.contentDown,
              RNAnimated.subtract(1, progress),
            ),
          )
        : null,
    [progress, stepHold?.contentDown, stepHold?.contentUp], // eslint-disable-line react-hooks/exhaustive-deps
  );

  // cuts the sheet along the raised bottom edge
  const clips =
    stepHold?.moving === true ||
    (follows &&
      tall &&
      // with the keyboard staying up the shell brings its own bottom edge along
      !(boundary.stays && boundary.moving) &&
      (stepHold !== null || !boundary.moving));
  // the cut is as wide as the shell, which gives up its margin on the way to fullscreen
  const { fromFullScreen, toFullScreen } = boundary;
  // the clip is the sheet's bottom edge, so it goes wherever a drag, an opening or a close takes the sheet, its content already moves on its own and is moved back
  const dragOffset = useContext(TrayDragOffsetContext);
  const clipDragStyle = useAnimatedStyle(
    () => {
      const inset = resolveShellInset(
        boundaryClock,
        fromFullScreen,
        toFullScreen,
      );

      return {
        left: inset,
        right: inset,
        bottom: inset,
        transform: [{ translateY: clips && dragOffset ? dragOffset.value : 0 }],
      };
    },
    [boundaryClock, clips, dragOffset, fromFullScreen, toFullScreen],
  );
  const contentDragStyle = useAnimatedStyle(
    () => {
      // back to the screen's frame
      const inset = -resolveShellInset(
        boundaryClock,
        fromFullScreen,
        toFullScreen,
      );

      return {
        left: inset,
        right: inset,
        bottom: inset,
        transform: [
          { translateY: clips && dragOffset ? -dragOffset.value : 0 },
        ],
      };
    },
    [boundaryClock, clips, dragOffset, fromFullScreen, toFullScreen],
  );

  return (
    <TrayKeyboardSheetContext.Provider value={sheet}>
      <TrayKeyboardRoomSwitchContext.Provider value={roomSwitch}>
        <TrayKeyboardKeptLiftContext.Provider value={keptLift}>
          <TrayKeyboardHeldBackContext.Provider value={nodes.heldBack}>
            <TrayKeyboardOverlapContext.Provider value={overlap}>
              <TrayKeyboardStepOffsetContext.Provider value={stepOffset}>
                <TrayKeyboardContentOffsetContext.Provider value={contentOffset}>
                  <Animated.View
                    collapsable={false}
                    pointerEvents="box-none"
                    style={[styles.fill, clipDragStyle]}
                  >
                    <RNAnimated.View
                      collapsable={false}
                      pointerEvents="box-none"
                      // the two moves cancel out, so they stay attached and switching the clip on or off moves nothing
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

const TrayKeyboardStepCompensation = ({
  value,
  hold,
  sign,
  children,
}: {
  value: SharedValue<number> | undefined;
  hold: TrayKeyboardLayoutHold | undefined;
  sign: 1 | -1;
  children: React.ReactNode;
}) => {
  const lift = useContext(TrayKeyboardKeptLiftContext);
  const clock = useContext(TrayShellTransitionContext)?.trayTransitionStart;
  const style = useAnimatedStyle(
    () => ({
      transform: [
        {
          translateY: value
            ? sign *
              (value.value -
                resolveKeptLift(lift, clock, hold) -
                resolveTrayKeyboardRoomBack(hold?.room, clock))
            : 0,
        },
      ],
    }),
    [clock, hold, lift, sign, value],
  );

  return value === undefined ? (
    <>{children}</>
  ) : (
    <Animated.View
      collapsable={false}
      pointerEvents="box-none"
      style={[styles.fill, style]}
    >
      {children}
    </Animated.View>
  );
};

// the sheet, held back from the lift by what does not fit
export const TrayKeyboardFitSheet = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const heldBack = useContext(TrayKeyboardHeldBackContext);
  const stepOffset = useContext(TrayKeyboardStepOffsetContext);
  // rendering again as a step lands also gives React the offset it rests on, so measuring inside the sheet stays right
  const stepHold = useContext(TrayKeyboardStepHoldContext);
  const keptOffset = useContext(TrayKeyboardLiftSwitchContext)
    ?.kept as RNAnimated.AnimatedInterpolation<number> | undefined;
  const roomBack = useContext(TrayKeyboardRoomSwitchContext)
    ?.back as RNAnimated.AnimatedInterpolation<number> | undefined;
  const offset = useMemo(
    () =>
      heldBack && stepOffset
        ? RNAnimated.add(
            RNAnimated.add(heldBack, stepOffset),
            RNAnimated.add(keptOffset ?? 0, roomBack ?? 0),
          )
        : heldBack,
    [heldBack, keptOffset, roomBack, stepOffset],
  );

  return offset === null ? (
    <>{children}</>
  ) : (
    <RNAnimated.View
      pointerEvents="box-none"
      style={[styles.fill, translate(offset)]}
    >
      <TrayKeyboardStepCompensation
        value={stepHold?.compensation}
        hold={stepHold?.layout}
        sign={1}
      >
        {children}
      </TrayKeyboardStepCompensation>
    </RNAnimated.View>
  );
};

// the footer's backing is drawn inside the held-back sheet, so it takes the lift back
export const TrayKeyboardFitFooterBacking = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const heldBack = useContext(TrayKeyboardHeldBackContext);
  const stepOffset = useContext(TrayKeyboardStepOffsetContext);
  const stepHold = useContext(TrayKeyboardStepHoldContext);
  const keptOffset = useContext(TrayKeyboardLiftSwitchContext)
    ?.kept as RNAnimated.AnimatedInterpolation<number> | undefined;
  const roomBack = useContext(TrayKeyboardRoomSwitchContext)
    ?.back as RNAnimated.AnimatedInterpolation<number> | undefined;
  const lifted = useMemo(() => {
    if (!heldBack) {
      return null;
    }

    const lift = RNAnimated.multiply(heldBack, -BACKING_LIFT);

    return stepOffset
      ? RNAnimated.add(
          lift,
          RNAnimated.multiply(
            RNAnimated.add(
              stepOffset,
              RNAnimated.add(keptOffset ?? 0, roomBack ?? 0),
            ),
            -1,
          ),
        )
      : lift;
  }, [heldBack, keptOffset, roomBack, stepOffset]);

  return lifted === null ? (
    <>{children}</>
  ) : (
    <RNAnimated.View
      pointerEvents="none"
      style={[styles.fill, translate(lifted)]}
    >
      <TrayKeyboardStepCompensation
        value={stepHold?.compensation}
        hold={stepHold?.layout}
        sign={-1}
      >
        {children}
      </TrayKeyboardStepCompensation>
    </RNAnimated.View>
  );
};

// the measured content, moved natively across a fullscreen boundary, it renders again as the boundary lands so measuring inside it stays right
export const TrayKeyboardFitContent = forwardRef<
  React.ComponentRef<typeof View>,
  ViewProps
>(({ style, ...props }, ref) => {
  const contentOffset = useContext(TrayKeyboardContentOffsetContext);
  useContext(TrayKeyboardStepHoldContext);
  const offsetStyle = useMemo(
    () => (contentOffset ? [style, translate(contentOffset)] : style),
    [contentOffset, style],
  );

  return contentOffset === null ? (
    <View ref={ref} style={style} {...props} />
  ) : (
    <RNAnimated.View
      ref={ref}
      style={offsetStyle as ViewStyle}
      {...props}
    />
  );
});

TrayKeyboardFitContent.displayName = "TrayKeyboardFitContent";

const styles = StyleSheet.create({
  fill: ABSOLUTE_FILL,
  // as large as the view around it, open above
  clip: {
    position: "absolute",
    top: -SCREEN_HEIGHT,
    left: 0,
    right: 0,
    bottom: 0,
    // all four the same, iOS draws its continuous corner for nothing else and the sheet's own is one, the top two are far above the screen
    borderRadius: BORDER_RADIUS,
    borderCurve: "continuous",
    overflow: "hidden",
  },
  clipContent: {
    position: "absolute",
    top: SCREEN_HEIGHT,
    left: 0,
    right: 0,
    bottom: 0,
  },
});
