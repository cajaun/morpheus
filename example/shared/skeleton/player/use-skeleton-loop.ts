import { useMemo } from "react";
import { useTrayTransitionLifecycle } from "react-native-morpheus";
import {
  Easing,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnUI } from "react-native-worklets";
import { BEAT_DURATION } from "./timing";

// the drawing's clock and what holds it still, a page keeps one and hands it to the drawing
export const useSkeletonLoop = (count: number) => {
  const still = useReducedMotion();
  // a still drawing rests on the first step
  const clock = useSharedValue(still ? 1 : 0);
  const { getActive } = useTrayTransitionLifecycle();

  return useMemo(() => {
    const beats = count + 1;
    const play = () => {
      if (still) {
        return;
      }

      scheduleOnUI(() => {
        "worklet";
        const linear = (duration: number) => ({
          duration,
          easing: Easing.linear,
        });

        // finishes the round it was held in, then loops
        clock.value = withTiming(
          beats,
          linear((beats - clock.value) * BEAT_DURATION),
          (finished) => {
            if (finished) {
              clock.value = 0;
              clock.value = withRepeat(
                withTiming(beats, linear(beats * BEAT_DURATION)),
                -1,
              );
            }
          },
        );
      });
    };
    const hold = () =>
      scheduleOnUI(() => {
        "worklet";
        // assigning a plain value ends the animation where it is
        clock.value = clock.value;
      });

    return {
      clock,
      play,
      hold,
      // a touch that ends without opening a tray lets the drawing go on
      release: () => {
        if (getActive() === null) {
          play();
        }
      },
    };
  }, [clock, count, getActive, still]);
};

export type SkeletonLoop = ReturnType<typeof useSkeletonLoop>;
