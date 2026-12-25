import {
  defineAnimation,
  type AnimatableValue,
  type Animation,
  type AnimationObject,
  type SharedValue,
} from "react-native-reanimated";
import { TRAY_KEYBOARD_CURVE_DURATION } from "../constants";
import type { TrayKeyboardGate } from "../transition/keyboard-gate";

interface TrayKeyboardHoldAnimation
  extends Animation<TrayKeyboardHoldAnimation> {
  current: number;
  previousAnimation: AnimationObject | null;
  innerFinished: boolean;
  // the keyboard never came, so the sheet runs its own curve after all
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

// whether this step moves its height on the keyboard's own animation, the sheet and the views following it all ask before anything moves, so they get one answer
export const holdsTrayHeightForKeyboard = (
  gate: TrayKeyboardGate | undefined,
  generation: number,
): gate is TrayKeyboardGate => {
  "worklet";

  return (
    gate?.hold !== undefined &&
    generation > 0 &&
    gate.hold.generation.value === generation &&
    gate.armedGeneration.value === generation &&
    // a keyboard already moving cannot take the height along any more
    gate.startedGeneration.value !== generation &&
    Math.abs(gate.keyboardProgress.value - (1 - gate.armedTarget.value)) < 0.01
  );
};

// keeps one edge of the sheet's frame still while iOS moves the sheet with the keyboard, then gives it its new place once the keyboard has landed, the animation it wraps keeps running underneath for everything that reads the transition's progress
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
          animation.innerFinished ||
          nextAnimation.onFrame(nextAnimation, now);

        if (animation.landed) {
          return true;
        }

        if (startedGeneration.value < generation) {
          return false;
        }

        if (!animation.checked) {
          animation.checked = true;
          // the gate stopped waiting, or no field asked for the keyboard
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
          now - startedAt.value < TRAY_KEYBOARD_CURVE_DURATION
        ) {
          return false;
        }

        // Reanimated ends a layout animation without drawing its last frame, so the new place gets a frame of its own first
        animation.landed = true;
        animation.current = target;
        onLanded?.();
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
