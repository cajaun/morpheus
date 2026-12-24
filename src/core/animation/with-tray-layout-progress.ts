import {
  defineAnimation,
  type AnimatableValue,
  type Animation,
  type AnimationObject,
  type SharedValue,
} from "react-native-reanimated";

interface TrayLayoutProgressAnimation
  extends Animation<TrayLayoutProgressAnimation> {
  current: AnimatableValue;
  previousAnimation: AnimationObject | null;
}

type WithTrayLayoutProgress = <T extends AnimatableValue>(
  nextAnimation: T,
  progress: SharedValue<number>,
  source: number,
  target: number,
  generation?: number,
  currentGeneration?: SharedValue<number>,
) => T;

// map rendered geometry back onto one normalized transition value
const resolveProgress = (current: number, source: number, target: number) => {
  "worklet";

  const distance = target - source;

  if (Math.abs(distance) < 0.001) {
    return 1;
  }

  return Math.min(1, Math.max(0, (current - source) / distance));
};

// follow the value Reanimated rendered instead of a parallel timing animation that could drift from native layout
export const withTrayLayoutProgress = function <T extends AnimationObject>(
  nextAnimationInput: T | (() => T),
  progress: SharedValue<number>,
  source: number,
  target: number,
  // the transition this layout belongs to, and the one the tray last committed
  generation = 0,
  currentGeneration?: SharedValue<number>,
): Animation<TrayLayoutProgressAnimation> {
  "worklet";

  // a newer step owns progress from its commit, this layout keeps moving the frame but stops writing, a write here cancels the newer step's clock animation on the same value
  const ownsProgress = () => {
    "worklet";

    return (
      generation <= 0 ||
      currentGeneration === undefined ||
      currentGeneration.value <= generation
    );
  };

  return defineAnimation<TrayLayoutProgressAnimation, T>(
    nextAnimationInput,
    () => {
      "worklet";

      const nextAnimation =
        typeof nextAnimationInput === "function"
          ? nextAnimationInput()
          : nextAnimationInput;

      const onFrame = (
        animation: TrayLayoutProgressAnimation,
        now: number,
      ) => {
        const finished = nextAnimation.onFrame(nextAnimation, now);
        animation.current = nextAnimation.current ?? animation.current;
        const current =
          typeof animation.current === "number"
            ? animation.current
            : target;

        if (ownsProgress()) {
          progress.value = finished
            ? 1
            : resolveProgress(current, source, target);
        }

        return finished;
      };

      const onStart = (
        animation: TrayLayoutProgressAnimation,
        value: AnimatableValue,
        now: number,
        previousAnimation: AnimationObject | null,
      ) => {
        if (nextAnimation.reduceMotion === undefined) {
          nextAnimation.reduceMotion = animation.reduceMotion;
        }

        if (ownsProgress()) {
          progress.value = 0;
        }
        nextAnimation.onStart(nextAnimation, value, now, previousAnimation);
        animation.current = nextAnimation.current ?? value;
        animation.previousAnimation = previousAnimation;
      };

      const callback = (finished?: boolean) => {
        if (finished && ownsProgress()) {
          progress.value = 1;
        }

        nextAnimation.callback?.(finished);
      };

      return {
        isHigherOrder: true,
        onFrame,
        onStart,
        current: nextAnimation.current!,
        callback,
        previousAnimation: null,
      };
    },
  );
} as WithTrayLayoutProgress;
