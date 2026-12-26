import {
  defineAnimation,
  type AnimatableValue,
  type Animation,
  type AnimationObject,
  type SharedValue,
} from "react-native-reanimated";
import type { TrayKeyboardGate } from "../transition/keyboard-gate";
import {
  hasTrayKeyboardLanded,
  missedTrayKeyboardEnd,
} from "./tray-keyboard-journey";

interface TrayKeyboardHoldAnimation extends Animation<TrayKeyboardHoldAnimation> {
  current: number;
  previousAnimation: AnimationObject | null;
  innerFinished: boolean;
  // the keyboard never came so the sheet runs its own curve after all
  released: boolean;
  checked: boolean;
  landed: boolean;
}

type WithTrayKeyboardHold = <T extends AnimatableValue>(
  nextAnimation: T,
  held: number,
  target: number,
  generation: number,
  startedGeneration: SharedValue<number>,
  startedAt: SharedValue<number>,
  gate: TrayKeyboardGate,
  onLanded?: () => void,
  onReleased?: () => void,
) => T;

// one edge of the sheet's frame stays still until the keyboard has landed
export const withTrayKeyboardHold = function <T extends AnimationObject>(
  nextAnimationInput: T | (() => T),
  held: number,
  target: number,
  generation: number,
  startedGeneration: SharedValue<number>,
  startedAt: SharedValue<number>,
  gate: TrayKeyboardGate,
  onLanded?: () => void,
  onReleased?: () => void,
): Animation<TrayKeyboardHoldAnimation> {
  "worklet";

  return defineAnimation<TrayKeyboardHoldAnimation, T>(
    nextAnimationInput,
    () => {
      "worklet";

      const nextAnimation =
        typeof nextAnimationInput === "function"
          ? nextAnimationInput()
          : nextAnimationInput;

      const onStart = (
        animation: TrayKeyboardHoldAnimation,
        value: AnimatableValue,
        now: number,
        previousAnimation: AnimationObject | null,
      ) => {
        if (nextAnimation.reduceMotion === undefined) {
          nextAnimation.reduceMotion = animation.reduceMotion;
        }

        nextAnimation.onStart(nextAnimation, value, now, previousAnimation);
        animation.previousAnimation = previousAnimation;
        animation.current = held;
        animation.innerFinished = false;
        animation.released = false;
        animation.checked = false;
        animation.landed = false;
      };

      const onFrame = (
        animation: TrayKeyboardHoldAnimation,
        now: number,
      ): boolean => {
        animation.innerFinished =
          animation.innerFinished || nextAnimation.onFrame(nextAnimation, now);

        if (animation.landed) {
          return true;
        }

        if (startedGeneration.value < generation) {
          return false;
        }

        if (!animation.checked) {
          animation.checked = true;
          // the gate stopped waiting or no field asked for the keyboard
          animation.released =
            gate.openedBy?.value === 3 || gate.openedBy?.value === 4;

          if (animation.released) {
            onReleased?.();
          }
        }

        if (animation.released) {
          animation.current =
            typeof nextAnimation.current === "number"
              ? nextAnimation.current
              : target;
          animation.landed = animation.innerFinished;
          return false;
        }

        if (
          !animation.innerFinished ||
          !hasTrayKeyboardLanded(gate, now - startedAt.value)
        ) {
          return false;
        }

        // reanimated never draws the last frame of a layout animation so the new place gets its own frame first
        animation.landed = true;
        animation.current = target;

        if (missedTrayKeyboardEnd(gate)) {
          onReleased?.();
        } else {
          onLanded?.();
        }

        return false;
      };

      const callback = (finished?: boolean) => {
        nextAnimation.callback?.(finished);
      };

      return {
        isHigherOrder: true,
        onFrame,
        onStart,
        current: held,
        callback,
        previousAnimation: null,
        innerFinished: false,
        released: false,
        checked: false,
        landed: false,
      };
    },
  );
} as unknown as WithTrayKeyboardHold;
