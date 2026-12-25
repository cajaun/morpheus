import {
  defineAnimation,
  type AnimatableValue,
  type Animation,
  type AnimationObject,
} from "react-native-reanimated";
import {
  HORIZONTAL_MARGIN,
  SCREEN_HEIGHT,
  TRAY_KEYBOARD_CURVE_DURATION,
  TRAY_KEYBOARD_GAP,
  TRAY_KEYBOARD_TOP_GAP,
} from "../constants";
import {
  TRAY_KEYBOARD_CARRY_MAX_WAIT_MS,
  type TrayKeyboardGate,
} from "../transition/keyboard-gate";
import { trayKeyboardEasing } from "./keyboard-easing";

// a keyboard not seen yet is taken to be about this much of the screen, for the frames before it reports its height
const UNSEEN_KEYBOARD_SHARE = 0.4;

// how much of a boundary's resize only makes up for the keyboard's lift, the rest is what moves the sheet's top edge
export const resolveTrayKeyboardCarryShare = (
  sheetHeight: number,
  keyboardHeight: number,
  safeAreaTop: number,
) => {
  "worklet";

  const resize = SCREEN_HEIGHT - HORIZONTAL_MARGIN - sheetHeight;

  if (resize <= 0) {
    return 0;
  }

  const height =
    keyboardHeight > 0 ? keyboardHeight : SCREEN_HEIGHT * UNSEEN_KEYBOARD_SHARE;
  // a tall sheet rises no further than its limit, see keyboard-fit
  const lift = Math.min(
    height - TRAY_KEYBOARD_GAP,
    Math.max(0, resize - safeAreaTop - TRAY_KEYBOARD_TOP_GAP),
  );

  return Math.min(1, Math.max(0, lift / resize));
};

interface TrayKeyboardCarryAnimation
  extends Animation<TrayKeyboardCarryAnimation> {
  current: number;
  from: number;
  startedAt: number;
  // when the keyboard started, -1 until it does
  keyboardStartedAt: number;
  previousFrameAt: number;
  // the shortest gap between two frames so far, 0 before the second one
  frameInterval: number;
}

type WithTrayKeyboardCarry = <T extends AnimatableValue>(
  boundary: T,
  generation: number,
  sheetHeight: number,
  safeAreaTop: number,
  gate: TrayKeyboardGate,
) => T;

const curve = (elapsed: number) => {
  "worklet";

  return trayKeyboardEasing(
    Math.min(1, Math.max(0, elapsed / TRAY_KEYBOARD_CURVE_DURATION)),
  );
};

// the boundary of a sheet that rides the keyboard, the lift is native and shows on the keyboard's first frame, so the top edge travels on its own clock and starts first, and the resize adds what the lift takes away from the keyboard's start on
export const withTrayKeyboardCarry = function <T extends AnimationObject>(
  // carries the end callback and the reduced motion setting
  boundaryInput: T | (() => T),
  generation: number,
  sheetHeight: number,
  safeAreaTop: number,
  gate: TrayKeyboardGate,
): Animation<TrayKeyboardCarryAnimation> {
  "worklet";

  return defineAnimation<TrayKeyboardCarryAnimation, T>(boundaryInput, () => {
    "worklet";

    const boundary =
      typeof boundaryInput === "function" ? boundaryInput() : boundaryInput;

    const onStart = (
      animation: TrayKeyboardCarryAnimation,
      value: AnimatableValue,
      now: number,
    ) => {
      animation.current = typeof value === "number" ? value : 0;
      animation.from = animation.current;
      animation.startedAt = now;
      animation.keyboardStartedAt = -1;
      animation.previousFrameAt = now;
      animation.frameInterval = 0;
    };

    const onFrame = (
      animation: TrayKeyboardCarryAnimation,
      now: number,
    ): boolean => {
      const sinceLastFrame = now - animation.previousFrameAt;
      animation.previousFrameAt = now;

      if (sinceLastFrame > 0) {
        animation.frameInterval =
          animation.frameInterval > 0
            ? Math.min(animation.frameInterval, sinceLastFrame)
            : sinceLastFrame;
      }

      if (animation.keyboardStartedAt < 0) {
        const signalled = gate.startedGeneration.value === generation;
        const moving =
          Math.abs(
            gate.keyboardProgress.value - (1 - gate.armedTarget.value),
          ) >= 0.01;

        if (signalled) {
          const signalledAt = gate.openedAt?.value || now;

          // iOS can take frames to build a first keyboard after its signal and draws nothing meanwhile, a frame is timed for when it shows, so a keyboard first seen now started no more than two frames ago
          animation.keyboardStartedAt =
            animation.frameInterval > 0
              ? Math.min(
                  now,
                  Math.max(signalledAt, now - animation.frameInterval * 2),
                )
              : Math.min(now, signalledAt);
        } else if (
          moving ||
          // a keyboard that never moves cannot hold the boundary
          now - animation.startedAt >= TRAY_KEYBOARD_CARRY_MAX_WAIT_MS
        ) {
          animation.keyboardStartedAt = now;
        }
      }

      const share = resolveTrayKeyboardCarryShare(
        sheetHeight,
        gate.keyboardHeight?.value ?? 0,
        safeAreaTop,
      );
      const edge = curve(now - animation.startedAt);
      const keyboard =
        animation.keyboardStartedAt < 0
          ? 0
          : curve(now - animation.keyboardStartedAt);

      if (edge >= 1 && keyboard >= 1) {
        animation.current = 1;
        return true;
      }

      animation.current =
        animation.from +
        (1 - animation.from) * ((1 - share) * edge + share * keyboard);
      return false;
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
      from: 0,
      startedAt: 0,
      keyboardStartedAt: -1,
      previousFrameAt: 0,
      frameInterval: 0,
    };
  });
} as unknown as WithTrayKeyboardCarry;
