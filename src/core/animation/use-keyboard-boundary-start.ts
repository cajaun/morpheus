import { useCallback } from "react";
import {
  useAnimatedRef,
  useSharedValue,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";
import type { View } from "react-native";
import { scheduleOnRN } from "react-native-worklets";
import { TRAY_KEYBOARD_CURVE_DURATION } from "../constants";
import { logWorklet } from "../logger";
import {
  withTrayTransitionStart,
  type TrayKeyboardGate,
} from "../transition-start";
import { commitPendingStyles } from "./commit-in-event";
import { isTrayKeyboardBoundaryMotionEnabled } from "./keyboard-boundary-motion";
import { trayKeyboardEasing } from "./keyboard-easing";
import { withTrayCommitReady } from "./with-tray-commit-ready";

// iOS posts the keyboard's start inside the keyboard's own animation, and a UI-thread event commits its styles before it returns, so a boundary put at its final frame there is moved by iOS on the keyboard's curve, position, size and content together, without a commit per frame that can reach the screen a refresh late
export const useKeyboardBoundaryStart = ({
  boundaryActive,
  morphStartedGeneration,
  morphProgress,
  sourceSafeAreaTop,
  destinationSafeAreaTop,
  currentSafeAreaTop,
  transitionStartedAt,
  transitionStartedGeneration,
  transitionLayoutStartedGeneration,
  transitionCompletedGeneration,
  transitionGeneration,
  keyboardGate,
  onTransitionStart,
  onTransitionComplete,
}: {
  boundaryActive: SharedValue<boolean>;
  morphStartedGeneration: SharedValue<number>;
  morphProgress: SharedValue<number>;
  sourceSafeAreaTop: SharedValue<number>;
  destinationSafeAreaTop: SharedValue<number>;
  currentSafeAreaTop: SharedValue<number>;
  transitionStartedAt: SharedValue<number>;
  transitionStartedGeneration: SharedValue<number>;
  transitionLayoutStartedGeneration: SharedValue<number>;
  transitionCompletedGeneration: SharedValue<number>;
  transitionGeneration: number;
  keyboardGate?: TrayKeyboardGate;
  onTransitionStart?: (startedAt: number, generation: number) => void;
  onTransitionComplete?: (finishedAt: number, generation: number) => void;
}) => {
  // the generation iOS moves, every other boundary runs on morphProgress
  const systemGeneration = useSharedValue(0);
  // the keyboard's curve for what iOS does not move, the background scale and the completion
  const systemProgress = useSharedValue(1);

  // the last generation iOS moved, kept when the next boundary takes over
  const lastSystemGeneration = useSharedValue(0);
  // see commitPendingStyles
  const commitProbeRef = useAnimatedRef<View>();
  const commitProbe = useSharedValue(0);

  // the keyboard's curve from the boundary's published start to its completion
  const runKeyboardClock = useCallback(
    (progress: SharedValue<number>, signalStart: boolean) => {
      "worklet";

      progress.value = 0;
      // the layout participant every boundary has, it publishes the start here and now on the animation clock the content fades run on, performance.now is another clock on iOS, ahead by however long the phone has slept
      progress.value = withTrayTransitionStart(
        withTiming(
          1,
          {
            duration: TRAY_KEYBOARD_CURVE_DURATION,
            easing: trayKeyboardEasing,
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
        ),
        transitionStartedGeneration,
        transitionStartedAt,
        transitionLayoutStartedGeneration,
        transitionCompletedGeneration,
        transitionGeneration,
        "layout",
        signalStart && onTransitionStart
          ? (startedAt: number, generation: number) => {
              "worklet";
              scheduleOnRN(onTransitionStart, startedAt, generation);
            }
          : undefined,
      );
    },
    [
      onTransitionComplete,
      onTransitionStart,
      transitionCompletedGeneration,
      transitionGeneration,
      transitionLayoutStartedGeneration,
      transitionStartedAt,
      transitionStartedGeneration,
    ],
  );

  const startWithKeyboard = useCallback(
    (keyboardTarget: number) => {
      "worklet";

      // only a boundary that is laid out and waiting for this keyboard, any other one keeps its own clock
      if (
        keyboardGate === undefined ||
        transitionGeneration <= 0 ||
        !boundaryActive.value ||
        morphStartedGeneration.value !== transitionGeneration ||
        transitionStartedGeneration.value >= transitionGeneration ||
        transitionCompletedGeneration.value >= transitionGeneration ||
        keyboardGate.armedGeneration.value !== transitionGeneration ||
        Math.abs(keyboardGate.armedTarget.value - keyboardTarget) > 0.01
      ) {
        return false;
      }

      // a sheet still resizing from an earlier step keeps writing its own frames, a frame written once is lost under them and the tray stays where the resize ends, a clock that writes every frame outlasts it
      if (
        transitionCompletedGeneration.value <
          transitionStartedGeneration.value &&
        transitionStartedGeneration.value !== lastSystemGeneration.value
      ) {
        return false;
      }

      // nothing has moved yet, so a boundary whose commits are held back just keeps its own clock, its final frame would land after the keyboard's animation was set up and snap
      if (!commitPendingStyles(commitProbe, commitProbeRef)) {
        logWorklet("BOUNDARY MISSED THE KEYBOARD'S ANIMATION", {
          generation: transitionGeneration,
        });
        return false;
      }

      systemGeneration.value = transitionGeneration;
      runKeyboardClock(systemProgress, true);
      // the final frame, this replaces the waiting clock without completing it
      morphProgress.value = 1;
      // its style has to be written in this event too, the boundary reaction may run after it
      currentSafeAreaTop.value = destinationSafeAreaTop.value;

      if (!commitPendingStyles(commitProbe, commitProbeRef)) {
        // a React commit came in between and nothing reached the screen, so back to the source frame and the boundary's own clock, from the start already published
        systemGeneration.value = 0;
        systemProgress.value = 1;
        currentSafeAreaTop.value = sourceSafeAreaTop.value;
        runKeyboardClock(morphProgress, false);
        logWorklet("BOUNDARY LOST THE KEYBOARD'S ANIMATION", {
          generation: transitionGeneration,
        });
        return false;
      }

      lastSystemGeneration.value = transitionGeneration;
      logWorklet("BOUNDARY STARTED WITH KEYBOARD", {
        generation: transitionGeneration,
        keyboardTarget,
        startedAt: transitionStartedAt.value,
      });

      return true;
    },
    [
      boundaryActive,
      commitProbe,
      commitProbeRef,
      currentSafeAreaTop,
      destinationSafeAreaTop,
      keyboardGate,
      lastSystemGeneration,
      morphProgress,
      morphStartedGeneration,
      runKeyboardClock,
      sourceSafeAreaTop,
      systemGeneration,
      systemProgress,
      transitionCompletedGeneration,
      transitionGeneration,
      transitionStartedAt,
      transitionStartedGeneration,
    ],
  );

  const dismissal = useSharedValue(0);
  const onLayoutReady = keyboardGate?.onLayoutReady;
  // a boundary that puts the keyboard away picks the moment, so it asks for it when its own start can go through
  const dismissKeyboardWhenReady = useCallback(
    (generation: number) => {
      "worklet";

      if (onLayoutReady) {
        dismissal.value = withTrayCommitReady(
          commitProbe,
          commitProbeRef,
          onLayoutReady,
          generation,
        );
      }
    },
    [commitProbe, commitProbeRef, dismissal, onLayoutReady],
  );

  return {
    startWithKeyboard,
    dismissKeyboardWhenReady: isTrayKeyboardBoundaryMotionEnabled()
      ? dismissKeyboardWhenReady
      : undefined,
    commitProbe,
    commitProbeRef,
    systemGeneration,
    systemProgress,
  };
};
