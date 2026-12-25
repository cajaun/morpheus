import {
  Easing,
  useAnimatedReaction,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import {
  FULL_SCREEN_ENTER_HOLD_FRAMES,
  FULL_SCREEN_LAYOUT_DURATION,
  FULL_SCREEN_SHELL_EASING_POINTS,
  TRAY_KEYBOARD_CURVE_DURATION,
} from "../constants";
import { trayKeyboardEasing } from "./keyboard-easing";
import { withTrayKeyboardCarry } from "./with-tray-keyboard-carry";
import { logWorklet } from "../logger";
import {
  isTrayKeyboardMovingWith,
  withTrayTransitionStart,
  type TrayKeyboardGate,
} from "../transition-start";

// the shell starts the boundary clock so frame, footer and content share one timestamp
export const useBoundaryClockStart = ({
  boundaryActive,
  morphStartedGeneration,
  morphProgress,
  transitionStartedGeneration,
  transitionStartedAt,
  transitionLayoutStartedGeneration,
  transitionCompletedGeneration,
  contentCommittedGeneration,
  waitForContentCommit,
  transitionGeneration,
  entersFullScreen,
  keyboardGate,
  keyboardCarrySheetHeight,
  safeAreaTop = 0,
  onTransitionStart,
  onTransitionComplete,
}: {
  boundaryActive: SharedValue<boolean>;
  morphStartedGeneration: SharedValue<number>;
  morphProgress: SharedValue<number>;
  transitionStartedGeneration: SharedValue<number>;
  transitionStartedAt: SharedValue<number>;
  transitionLayoutStartedGeneration: SharedValue<number>;
  transitionCompletedGeneration: SharedValue<number>;
  contentCommittedGeneration: SharedValue<number> | undefined;
  waitForContentCommit: boolean;
  transitionGeneration: number;
  entersFullScreen: boolean;
  // armed when the boundary brings the keyboard up or puts it away, the clock then starts on the keyboard's own start signal
  keyboardGate?: TrayKeyboardGate;
  // the sheet's height when the shell rides the keyboard, its clock starts at once and takes the keyboard in as it comes
  keyboardCarrySheetHeight?: number;
  safeAreaTop?: number;
  onTransitionStart?: (startedAt: number, generation: number) => void;
  onTransitionComplete?: (finishedAt: number, generation: number) => void;
}) => {
  useAnimatedReaction(
    () => ({
      active: boundaryActive.value,
      startedGeneration: transitionStartedGeneration.value,
      completedGeneration: transitionCompletedGeneration.value,
      contentCommitted:
        !waitForContentCommit ||
        (contentCommittedGeneration?.value ?? 0) >= transitionGeneration,
    }),
    (state) => {
      if (
        !state.active ||
        !state.contentCommitted ||
        transitionGeneration <= 0 ||
        state.completedGeneration >= transitionGeneration ||
        morphStartedGeneration.value === transitionGeneration
      ) {
        return;
      }

      morphStartedGeneration.value = transitionGeneration;

      // read before the dismissal below, with the keyboard the shell runs the keyboard's curve so both land on one frame, its own curve lands earlier and leaves the footer settling alone
      const movesWithKeyboard = isTrayKeyboardMovingWith(
        keyboardGate,
        transitionGeneration,
      );

      // the boundary is ready to move, so a keyboard it puts away is dismissed now, and a field that waits for the shell gets its focus
      if (
        keyboardGate?.onLayoutReady &&
        keyboardGate.armedGeneration.value === transitionGeneration
      ) {
        scheduleOnRN(keyboardGate.onLayoutReady, transitionGeneration);
      }

      logWorklet("BOUNDARY CLOCK START", {
        generation: transitionGeneration,
        startedAt: transitionStartedAt.value,
        startedGeneration: state.startedGeneration,
        layoutStartedGeneration: transitionLayoutStartedGeneration.value,
        completedGeneration: state.completedGeneration,
        morphProgress: morphProgress.value,
      });
      const onTransitionStartSignal = onTransitionStart
        ? (startedAt: number, generation: number) => {
            "worklet";
            scheduleOnRN(onTransitionStart, startedAt, generation);
          }
        : undefined;
      const boundary = withTiming(
        1,
        {
          duration: movesWithKeyboard
            ? TRAY_KEYBOARD_CURVE_DURATION
            : FULL_SCREEN_LAYOUT_DURATION,
          easing: movesWithKeyboard
            ? trayKeyboardEasing
            : Easing.bezier(...FULL_SCREEN_SHELL_EASING_POINTS),
        },
        (finished) => {
          "worklet";

          if (finished && onTransitionComplete) {
            scheduleOnRN(
              onTransitionComplete,
              performance.now(),
              transitionGeneration,
            );
          }
        },
      );
      const carried =
        movesWithKeyboard &&
        keyboardGate !== undefined &&
        keyboardCarrySheetHeight !== undefined;

      morphProgress.value = withTrayTransitionStart(
        carried
          ? withTrayKeyboardCarry(
              boundary,
              transitionGeneration,
              keyboardCarrySheetHeight,
              safeAreaTop,
              keyboardGate,
            )
          : boundary,
        transitionStartedGeneration,
        transitionStartedAt,
        transitionLayoutStartedGeneration,
        transitionCompletedGeneration,
        transitionGeneration,
        "layout",
        onTransitionStartSignal,
        false,
        false,
        carried ? undefined : keyboardGate,
        entersFullScreen ? FULL_SCREEN_ENTER_HOLD_FRAMES : 0,
      );
    },
    [
      boundaryActive,
      contentCommittedGeneration,
      entersFullScreen,
      keyboardCarrySheetHeight,
      keyboardGate,
      morphProgress,
      morphStartedGeneration,
      onTransitionComplete,
      onTransitionStart,
      safeAreaTop,
      transitionCompletedGeneration,
      transitionGeneration,
      transitionLayoutStartedGeneration,
      transitionStartedAt,
      transitionStartedGeneration,
      waitForContentCommit,
    ],
  );
};
