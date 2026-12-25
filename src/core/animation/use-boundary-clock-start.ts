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
  HORIZONTAL_MARGIN,
  SCREEN_HEIGHT,
  TRAY_KEYBOARD_CURVE_DURATION,
} from "../constants";
import { trayKeyboardEasing } from "./keyboard-easing";
import { withTrayKeyboardCarry } from "./with-tray-keyboard-carry";
import {
  holdsTrayHeightForKeyboard,
  withTrayKeyboardBoundaryHold,
} from "./with-tray-keyboard-hold";
import { logWorklet } from "../logger";
import { TRAY_KEYBOARD_CARRY_MAX_WAIT_MS } from "../transition/keyboard-gate";
import {
  isTrayKeyboardMovingWith,
  withTrayTransitionStart,
  type TrayKeyboardGate,
} from "../transition-start";

const gateNeverStarted = (
  gate: TrayKeyboardGate | undefined,
  generation: number,
) => {
  "worklet";

  return gate !== undefined && gate.startedGeneration.value < generation;
};

export type TrayKeyboardHoldSheet = {
  contentHeight: number;
  footerHeight: { value: number };
  hasFooter: { value: boolean };
};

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
  keyboardHoldSheet,
  sourceSafeAreaTop,
  destinationSafeAreaTop,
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
  // the sheet's measures as its frame style adds them up, set when iOS may move the shell itself
  keyboardHoldSheet?: TrayKeyboardHoldSheet;
  sourceSafeAreaTop?: SharedValue<number>;
  destinationSafeAreaTop?: SharedValue<number>;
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

      const hold = keyboardGate?.hold;
      const holds =
        hold !== undefined &&
        movesWithKeyboard &&
        keyboardHoldSheet !== undefined &&
        holdsTrayHeightForKeyboard(keyboardGate, transitionGeneration);
      let previousOffset = 0;
      let previousContentOffset = 0;

      if (hold && holds) {
        const sheetTop =
          SCREEN_HEIGHT -
          HORIZONTAL_MARGIN -
          keyboardHoldSheet.contentHeight -
          (keyboardHoldSheet.hasFooter.value
            ? keyboardHoldSheet.footerHeight.value
            : 0);
        const sourceTop = entersFullScreen ? sheetTop : 0;
        const targetTop = entersFullScreen ? 0 : sheetTop;
        const sourceContentTop = sourceSafeAreaTop?.value ?? 0;
        const targetContentTop = destinationSafeAreaTop?.value ?? 0;

        // turning an unfinished boundary around, its offset goes into the frame this one holds, so nothing on screen moves
        previousOffset = hold.offset.value;
        previousContentOffset = hold.contentOffset.value;
        hold.compensation.value = -previousOffset;
        hold.contentCompensation.value = -previousContentOffset;
        hold.frameTop.value = sourceTop;
        hold.contentTop.value = sourceContentTop;
        hold.offset.value = previousOffset + targetTop - sourceTop;
        hold.contentOffset.value =
          previousContentOffset + targetContentTop - sourceContentTop;
        hold.heldGeneration.value = transitionGeneration;
      } else if (
        hold &&
        Math.abs(hold.offset.value + hold.compensation.value) >= 0.001
      ) {
        // an unfinished boundary gives way to one without the keyboard, whose own keyboard may never have started
        if (gateNeverStarted(keyboardGate, hold.heldGeneration.value)) {
          hold.offset.value = -hold.compensation.value;
          hold.contentOffset.value = -hold.contentCompensation.value;
        } else {
          hold.compensation.value = -hold.offset.value;
          hold.contentCompensation.value = -hold.contentOffset.value;
        }

        scheduleOnRN(
          hold.onSettled,
          hold.offset.value,
          hold.contentOffset.value,
        );
      }

      // the boundary is ready to move, so a keyboard it puts away is dismissed now, and a field that waits for the shell gets its focus
      if (
        keyboardGate?.onLayoutReady &&
        keyboardGate.armedGeneration.value === transitionGeneration
      ) {
        if (hold && holds) {
          scheduleOnRN(
            keyboardGate.onLayoutReady,
            transitionGeneration,
            hold.offset.value,
            hold.contentOffset.value,
          );
        } else {
          scheduleOnRN(keyboardGate.onLayoutReady, transitionGeneration);
        }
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
        !holds &&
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
          : hold && holds
            ? withTrayKeyboardBoundaryHold(
                boundary,
                keyboardGate,
                () => {
                  "worklet";
                  // the shell takes the distance over in the frame the offset gives it back
                  hold.compensation.value = -hold.offset.value;
                  hold.contentCompensation.value = -hold.contentOffset.value;
                  scheduleOnRN(
                    hold.onSettled,
                    hold.offset.value,
                    hold.contentOffset.value,
                  );
                },
                () => {
                  "worklet";
                  hold.offset.value = previousOffset;
                  hold.contentOffset.value = previousContentOffset;
                  scheduleOnRN(
                    hold.onSettled,
                    previousOffset,
                    previousContentOffset,
                  );
                },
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
        holds ? TRAY_KEYBOARD_CARRY_MAX_WAIT_MS : undefined,
      );
    },
    [
      boundaryActive,
      contentCommittedGeneration,
      entersFullScreen,
      destinationSafeAreaTop,
      keyboardCarrySheetHeight,
      keyboardGate,
      keyboardHoldSheet,
      sourceSafeAreaTop,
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
