import { useLayoutEffect } from "react";
import { useTrayHost, useTrayTransitionLifecycle } from "react-native-morpheus";
import type { SkeletonLoop } from "./use-skeleton-loop";

// holds the drawing while a tray is open and until it has finished closing, so the two never share a frame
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

    // the stack empties when a tray starts to close, its transition settles once it is gone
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
