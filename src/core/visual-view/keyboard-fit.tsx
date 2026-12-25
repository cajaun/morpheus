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
  TrayDragOffsetContext,
  TrayKeyboardBoundaryContext,
  TrayKeyboardLeavingContext,
  TrayShellTransitionContext,
} from "./contexts";
import type { TrayTransitionStart } from "../transition-start";
import { useTrayKeyboardMotion } from "./keyboard-motion";
import { TrayKeyboardStepHoldContext } from "./keyboard-step-hold";

// no software keyboard needs more room than this, a sheet with more space above it never has to give way
export const TRAY_KEYBOARD_MAX_TRAVEL = 400;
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
  closeHoldId,
  visible = true,
  children,
}: {
  enabled: boolean;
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

      if (Math.abs(next - roomRef.current) < 0.5) {
        return;
      }

      const keyboardVisible = KeyboardController.isVisible();

      if (keyboardVisible && leavingRef.current) {
        // the held distance already shrinks to nothing with the keyboard, changing it as well would move the sheet before the step starts
        pendingRoomRef.current = next;
        return;
      }

      roomRef.current = next;

      if (keyboardVisible) {
        // the sheet resizes on its own curve with the keyboard up, so the held distance changes on the same one
        RNAnimated.timing(room, {
          toValue: next,
          duration: MORPH_LAYOUT_DURATION,
          easing: RNEasing.bezier(...SHEET_EASING_POINTS),
          useNativeDriver: true,
        }).start();
      } else {
        room.setValue(next);
      }

      setTall(next < TRAY_KEYBOARD_MAX_TRAVEL);
      syncOverlap();
    },
    [room, safeAreaTop, syncOverlap],
  );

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
        room.setValue(pending);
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
  }, [room, syncOverlap]);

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

  const follows = enabled || heldRef.current;
  const nodes = useMemo(() => {
    // the region's lift is the keyboard's height less the gap, the sheet keeps only its room of it, both grow with the keyboard so the top edge glides to its limit instead of stopping short
    const lift = RNAnimated.add(
      RNAnimated.multiply(height, -1),
      RNAnimated.multiply(progress, -TRAY_KEYBOARD_GAP),
    );
    const heldBack = RNAnimated.subtract(
      lift,
      RNAnimated.multiply(progress, room),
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
      heldBack: follows
        ? heldBack
        : heldBack.interpolate({ inputRange: [0, 1], outputRange: [0, 0] }),
      clipDrop,
      clipRise: RNAnimated.multiply(clipDrop, -1),
    };
  }, [follows, height, progress, room]);

  const stepHold = useContext(TrayKeyboardStepHoldContext);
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
    (follows && tall && (stepHold !== null || !boundary.moving));
  // the cut is as wide as the shell, which gives up its margin on the way to fullscreen
  const boundaryClock = useContext(TrayShellTransitionContext)
    ?.trayTransitionStart;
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
                    translate(nodes.clipDrop),
                  ]}
                >
                  <RNAnimated.View
                    collapsable={false}
                    pointerEvents="box-none"
                    style={[
                      clips ? styles.clipContent : styles.fill,
                      translate(nodes.clipRise),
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
    </TrayKeyboardSheetContext.Provider>
  );
};

const TrayKeyboardStepCompensation = ({
  value,
  sign,
  children,
}: {
  value: SharedValue<number> | undefined;
  sign: 1 | -1;
  children: React.ReactNode;
}) => {
  const style = useAnimatedStyle(
    () => ({ transform: [{ translateY: value ? sign * value.value : 0 }] }),
    [sign, value],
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
  const offset = useMemo(
    () => (heldBack && stepOffset ? RNAnimated.add(heldBack, stepOffset) : heldBack),
    [heldBack, stepOffset],
  );

  return offset === null ? (
    <>{children}</>
  ) : (
    <RNAnimated.View
      pointerEvents="box-none"
      style={[styles.fill, translate(offset)]}
    >
      <TrayKeyboardStepCompensation value={stepHold?.compensation} sign={1}>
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
  const lifted = useMemo(() => {
    if (!heldBack) {
      return null;
    }

    const lift = RNAnimated.multiply(heldBack, -BACKING_LIFT);

    return stepOffset
      ? RNAnimated.add(lift, RNAnimated.multiply(stepOffset, -1))
      : lift;
  }, [heldBack, stepOffset]);

  return lifted === null ? (
    <>{children}</>
  ) : (
    <RNAnimated.View
      pointerEvents="none"
      style={[styles.fill, translate(lifted)]}
    >
      <TrayKeyboardStepCompensation value={stepHold?.compensation} sign={-1}>
        {children}
      </TrayKeyboardStepCompensation>
    </RNAnimated.View>
  );
};

// the measured content, moved by iOS across a fullscreen boundary, it renders again as the boundary lands so measuring inside it stays right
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
