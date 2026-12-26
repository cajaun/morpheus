import { useLayoutEffect } from "react";
import { useTrayHost, useTrayTransitionLifecycle } from "react-native-morpheus";
import type { SkeletonLoop } from "./use-skeleton-loop";

export const HoldWhileTrayIsUp = ({
  play,
  hold,
}: Pick<SkeletonLoop, "play" | "hold">) => {
  const open = useTrayHost().stack.length > 0;
  const { getActive, subscribeSettled } = useTrayTransitionLifecycle();

  useLayoutEffect(() => {
    if (open) {
      return;
    }

    if (getActive() === null) {
      play();

      return hold;
    }

    const unsubscribe = subscribeSettled?.(() => {
      if (getActive() === null) {
        unsubscribe?.();
        play();
      }
    });

    return () => {
      unsubscribe?.();
      hold();
    };
  }, [getActive, hold, open, play, subscribeSettled]);

  return null;
};
