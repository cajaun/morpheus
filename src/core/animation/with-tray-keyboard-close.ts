import {
  defineAnimation,
  type AnimatableValue,
  type Animation,
  type AnimationObject,
  type SharedValue,
} from "react-native-reanimated";
import { TRAY_KEYBOARD_GATE_MAX_WAIT_MS } from "../transition/keyboard-gate";

interface TrayKeyboardCloseAnimation
  extends Animation<TrayKeyboardCloseAnimation> {
  current: AnimatableValue;
  previousAnimation: AnimationObject | null;
  requestedAt: number;
  keyboardFrom: number;
  started: boolean;
}

type WithTrayKeyboardClose = <T extends AnimatableValue>(
  nextAnimation: T,
  keyboardProgress: SharedValue<number>,
) => T;

// holds a closing tray until the keyboard it dismissed starts down, so the two leave on one frame, a keyboard that never moves cannot hold it for long
export const withTrayKeyboardClose = function <T extends AnimationObject>(
  nextAnimationInput: T | (() => T),
  keyboardProgress: SharedValue<number>,
): Animation<TrayKeyboardCloseAnimation> {
  "worklet";

  return defineAnimation<TrayKeyboardCloseAnimation, T>(
    nextAnimationInput,
    () => {
      "worklet";

      const nextAnimation =
        typeof nextAnimationInput === "function"
          ? nextAnimationInput()
          : nextAnimationInput;

      const onStart = (
        animation: TrayKeyboardCloseAnimation,
        value: AnimatableValue,
        now: number,
        previousAnimation: AnimationObject | null,
      ) => {
        if (nextAnimation.reduceMotion === undefined) {
          nextAnimation.reduceMotion = animation.reduceMotion;
        }

        animation.current = value;
        animation.previousAnimation = previousAnimation;
        animation.requestedAt = now;
        animation.keyboardFrom = keyboardProgress.value;
        animation.started = false;
      };

      const onFrame = (
        animation: TrayKeyboardCloseAnimation,
        now: number,
      ): boolean => {
        if (!animation.started) {
          const keyboardMoving =
            keyboardProgress.value < animation.keyboardFrom - 0.001 ||
            keyboardProgress.value <= 0.01;

          if (
            !keyboardMoving &&
            now - animation.requestedAt < TRAY_KEYBOARD_GATE_MAX_WAIT_MS
          ) {
            return false;
          }

          animation.started = true;
          nextAnimation.onStart(
            nextAnimation,
            animation.current,
            now,
            animation.previousAnimation,
          );
        }

        const finished = nextAnimation.onFrame(nextAnimation, now);
        animation.current = nextAnimation.current ?? animation.current;

        return finished;
      };

      const callback = (finished?: boolean) => {
        nextAnimation.callback?.(finished);
      };

      return {
        isHigherOrder: true,
        onFrame,
        onStart,
        current: nextAnimation.current!,
        callback,
        previousAnimation: null,
        requestedAt: 0,
        keyboardFrom: 0,
        started: false,
      };
    },
  );
} as unknown as WithTrayKeyboardClose;
