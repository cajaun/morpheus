import {
  defineAnimation,
  type AnimatableValue,
  type Animation,
  type AnimationObject,
} from "react-native-reanimated";
import type { TrayKeyboardGate } from "../transition/keyboard-gate";

// a keyboard that opened the gate without moving gets this long to start before the sheet falls back to its own curve
export const TRAY_KEYBOARD_FOLLOW_STALL_MS = 150;
// a keyboard that never finishes cannot hold the sheet, it lands on its target after this
export const TRAY_KEYBOARD_FOLLOW_MAX_MS = 1200;

interface TrayKeyboardFollowAnimation
  extends Animation<TrayKeyboardFollowAnimation> {
  current: number;
  previousAnimation: AnimationObject | null;
  startedAt: number;
  // where the keyboard was when the sheet started, a keyboard brought up early is already partway
  keyboardFrom: number;
  fraction: number;
  // 0 follows the keyboard, 1 runs the sheet's own curve
  mode: number;
  arrived: boolean;
}

type WithTrayKeyboardFollow = <T extends AnimatableValue>(
  fallback: T,
  source: number,
  target: number,
  gate: TrayKeyboardGate,
) => T;

// how far the keyboard has gone from where the sheet started toward its target, 0 there and 1 at the target
export const resolveTrayKeyboardFraction = (
  keyboardProgress: number,
  keyboardTarget: number,
  keyboardFrom: number = 1 - keyboardTarget,
) => {
  "worklet";

  const from = keyboardFrom;
  const distance = keyboardTarget - from;

  if (Math.abs(distance) < 0.001) {
    return 1;
  }

  return Math.min(1, Math.max(0, (keyboardProgress - from) / distance));
};

// a sheet dimension that moves on the keyboard's own progress, so a step that brings up or puts away the keyboard grows or shrinks with it frame for frame, the keyboard's curve and duration vary by situation so no fixed curve can match it, the fallback is the sheet's own curve for a keyboard that does not move
export const withTrayKeyboardFollow = function <T extends AnimationObject>(
  fallbackInput: T | (() => T),
  source: number,
  target: number,
  gate: TrayKeyboardGate,
): Animation<TrayKeyboardFollowAnimation> {
  "worklet";

  return defineAnimation<TrayKeyboardFollowAnimation, T>(
    fallbackInput,
    () => {
      "worklet";

      const fallback =
        typeof fallbackInput === "function" ? fallbackInput() : fallbackInput;

      const startFallback = (
        animation: TrayKeyboardFollowAnimation,
        now: number,
      ) => {
        animation.mode = 1;
        fallback.onStart(
          fallback,
          animation.current,
          now,
          animation.previousAnimation,
        );
      };

      const onStart = (
        animation: TrayKeyboardFollowAnimation,
        value: AnimatableValue,
        now: number,
        previousAnimation: AnimationObject | null,
      ) => {
        if (fallback.reduceMotion === undefined) {
          fallback.reduceMotion = animation.reduceMotion;
        }

        animation.current = typeof value === "number" ? value : source;
        animation.previousAnimation = previousAnimation;
        animation.startedAt = now;
        animation.fraction = 0;
        animation.mode = 0;
        animation.arrived = false;

        const keyboardTarget = gate.armedTarget.value;
        const keyboardProgress = gate.keyboardProgress.value;
        // the sheet covers the rest of the keyboard's travel from where the first follower started, a keyboard that started before the new step rendered is partway already
        const generation = gate.armedGeneration.value;

        if (gate.followFrom && gate.followFromGeneration) {
          if (gate.followFromGeneration.value !== generation) {
            gate.followFromGeneration.value = generation;
            gate.followFrom.value = keyboardProgress;
          }

          animation.keyboardFrom = gate.followFrom.value;
        } else {
          animation.keyboardFrom = keyboardProgress;
        }
        const keyboardAtTarget =
          Math.abs(keyboardProgress - keyboardTarget) < 0.01;
        const keyboardAtStart =
          Math.abs(keyboardProgress - (1 - keyboardTarget)) < 0.01;

        // the keyboard is already where the step wants it, the gate gave up waiting for it, or no field asked for it, so nothing will drive the sheet
        const keyboardNotComing =
          gate.openedBy?.value === 3 || gate.openedBy?.value === 4;

        if (keyboardAtTarget || (keyboardAtStart && keyboardNotComing)) {
          startFallback(animation, now);
        }
      };

      const onFrame = (
        animation: TrayKeyboardFollowAnimation,
        now: number,
      ): boolean => {
        if (animation.mode === 1) {
          const finished = fallback.onFrame(fallback, now);
          animation.current =
            typeof fallback.current === "number"
              ? fallback.current
              : animation.current;
          return finished;
        }

        if (animation.arrived) {
          return true;
        }

        const elapsed = now - animation.startedAt;
        // the sheet never moves back while the keyboard settles
        const fraction = Math.max(
          animation.fraction,
          resolveTrayKeyboardFraction(
            gate.keyboardProgress.value,
            gate.armedTarget.value,
            animation.keyboardFrom,
          ),
        );

        if (fraction < 0.001 && elapsed > TRAY_KEYBOARD_FOLLOW_STALL_MS) {
          startFallback(animation, now);
          return false;
        }

        animation.fraction = fraction;

        if (fraction >= 0.999 || elapsed > TRAY_KEYBOARD_FOLLOW_MAX_MS) {
          // Reanimated ends a layout animation without drawing its last frame, so the target gets a frame of its own first
          animation.current = target;
          animation.arrived = true;
          return false;
        }

        animation.current = source + (target - source) * fraction;
        return false;
      };

      const callback = (finished?: boolean) => {
        fallback.callback?.(finished);
      };

      return {
        isHigherOrder: true,
        onFrame,
        onStart,
        current: source,
        callback,
        previousAnimation: null,
        startedAt: 0,
        keyboardFrom: 0,
        fraction: 0,
        mode: 0,
        arrived: false,
      };
    },
  );
} as unknown as WithTrayKeyboardFollow;
