import {
  defineAnimation,
  type AnimatableValue,
  type Animation,
  type AnimationObject,
} from "react-native-reanimated";
import type { TrayKeyboardGate } from "../transition/keyboard-gate";

// the sheet falls back to its own curve when a keyboard has not moved by then
export const TRAY_KEYBOARD_FOLLOW_STALL_MS = 150;
// a keyboard that never finishes cannot hold the sheet past this
export const TRAY_KEYBOARD_FOLLOW_MAX_MS = 1200;

interface TrayKeyboardFollowAnimation
  extends Animation<TrayKeyboardFollowAnimation> {
  current: number;
  previousAnimation: AnimationObject | null;
  startedAt: number;
  // a keyboard brought up early is already partway
  keyboardFrom: number;
  fraction: number;
  // 0 follows the keyboard and 1 runs the sheet's own curve
  mode: number;
  arrived: boolean;
}

type WithTrayKeyboardFollow = <T extends AnimatableValue>(
  fallback: T,
  source: number,
  target: number,
  gate: TrayKeyboardGate,
) => T;

// runs from 0 where the sheet started to 1 at the target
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

// follows the keyboard's own progress because its curve and duration vary by situation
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
        // the sheet covers the rest of the keyboard's travel from where the first follower started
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

        // nothing will drive the sheet when the keyboard is already where the step wants it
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
          // reanimated never draws the last frame of a layout animation so the target gets its own frame first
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
