import {
  defineAnimation,
  type AnimatableValue,
  type Animation,
  type AnimationObject,
} from "react-native-reanimated";
import type { TrayKeyboardGate } from "../transition/keyboard-gate";
import {
  hasTrayKeyboardLanded,
  missedTrayKeyboardEnd,
} from "./tray-keyboard-journey";

interface TrayKeyboardBoundaryHoldAnimation extends Animation<TrayKeyboardBoundaryHoldAnimation> {
  current: AnimatableValue;
  startedAt: number;
  innerFinished: boolean;
  released: boolean;
}

type WithTrayKeyboardBoundaryHold = <T extends AnimatableValue>(
  boundary: T,
  gate: TrayKeyboardGate,
  onLanded: () => void,
  onReleased: () => void,
) => T;

// the shell gets its new frame in the frame the boundary's progress ends on
export const withTrayKeyboardBoundaryHold = function <
  T extends AnimationObject,
>(
  boundaryInput: T | (() => T),
  gate: TrayKeyboardGate,
  onLanded: () => void,
  onReleased: () => void,
): Animation<TrayKeyboardBoundaryHoldAnimation> {
  "worklet";

  return defineAnimation<TrayKeyboardBoundaryHoldAnimation, T>(
    boundaryInput,
    () => {
      "worklet";

      const boundary =
        typeof boundaryInput === "function" ? boundaryInput() : boundaryInput;

      const onStart = (
        animation: TrayKeyboardBoundaryHoldAnimation,
        value: AnimatableValue,
        now: number,
        previousAnimation: AnimationObject | null,
      ) => {
        if (boundary.reduceMotion === undefined) {
          boundary.reduceMotion = animation.reduceMotion;
        }

        boundary.onStart(boundary, value, now, previousAnimation);
        animation.current = value;
        animation.startedAt = now;
        animation.innerFinished = false;
        // the gate stopped waiting or no field asked for the keyboard
        animation.released =
          gate.openedBy?.value === 3 || gate.openedBy?.value === 4;

        if (animation.released) {
          onReleased();
        }
      };

      const onFrame = (
        animation: TrayKeyboardBoundaryHoldAnimation,
        now: number,
      ): boolean => {
        if (!animation.innerFinished) {
          animation.innerFinished = boundary.onFrame(boundary, now);
          animation.current = boundary.current ?? animation.current;
        }

        if (!animation.innerFinished || animation.released) {
          return animation.innerFinished;
        }

        // on ios the boundary's own clock ends with the keyboard
        if (
          gate.hold?.reportsFrames &&
          !hasTrayKeyboardLanded(gate, now - animation.startedAt)
        ) {
          return false;
        }

        if (missedTrayKeyboardEnd(gate)) {
          onReleased();
        } else {
          onLanded();
        }

        return true;
      };

      const callback = (finished?: boolean) => {
        boundary.callback?.(finished);
      };

      return {
        isHigherOrder: true,
        onFrame,
        onStart,
        current: 0,
        callback,
        startedAt: 0,
        innerFinished: false,
        released: false,
      };
    },
  );
} as unknown as WithTrayKeyboardBoundaryHold;
