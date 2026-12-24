import type { View } from "react-native";
import {
  defineAnimation,
  type AnimatedRef,
  type Animation,
  type SharedValue,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { commitPendingStyles } from "./commit-in-event";

// a tray that cannot commit for this many frames goes ahead anyway
export const TRAY_COMMIT_READY_MAX_FRAMES = 4;

interface TrayCommitReadyAnimation extends Animation<TrayCommitReadyAnimation> {
  current: number;
  frames: number;
}

type WithTrayCommitReady = (
  probe: SharedValue<number>,
  probeRef: AnimatedRef<View>,
  onReady: (generation: number) => void,
  generation: number,
) => number;

// calls back on the first frame a commit goes straight through, so a keyboard dismissed there finds React's last commit on the screen and Reanimated free to write in the keyboard's start event
export const withTrayCommitReady = ((
  probe: SharedValue<number>,
  probeRef: AnimatedRef<View>,
  onReady: (generation: number) => void,
  generation: number,
) => {
  "worklet";

  return defineAnimation<TrayCommitReadyAnimation>(0 as never, () => {
    "worklet";

    return {
      // not a plain animation, Reanimated drops one of those when it starts at the value it already has and under Reduce Motion, and the keyboard would never be dismissed
      isHigherOrder: true,
      current: 0,
      frames: 0,
      onStart: (animation: TrayCommitReadyAnimation) => {
        animation.frames = 0;
      },
      onFrame: (animation: TrayCommitReadyAnimation) => {
        animation.frames += 1;

        if (
          !commitPendingStyles(probe, probeRef) &&
          animation.frames < TRAY_COMMIT_READY_MAX_FRAMES
        ) {
          return false;
        }

        animation.current = 1;
        scheduleOnRN(onReady, generation);
        return true;
      },
    } as unknown as TrayCommitReadyAnimation;
  });
}) as unknown as WithTrayCommitReady;
