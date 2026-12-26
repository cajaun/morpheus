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
import { usePreferences } from "@/shared/preferences/store";
import { BEAT_DURATION } from "./timing";

export const useSkeletonLoop = (count: number) => {
  const { previews } = usePreferences();
  const reducesMotion = useReducedMotion();
  const still = reducesMotion || !previews;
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
        clock.value = clock.value;
      });

    return {
      clock,
      play,
      hold,
      release: () => {
        if (getActive() === null) {
          play();
        }
      },
    };
  }, [clock, count, getActive, still]);
};

export type SkeletonLoop = ReturnType<typeof useSkeletonLoop>;
