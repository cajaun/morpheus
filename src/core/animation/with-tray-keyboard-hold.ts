import {
  defineAnimation,
  type AnimatableValue,
  type Animation,
  type AnimationObject,
  type SharedValue,
} from "react-native-reanimated";
import { TRAY_KEYBOARD_CURVE_DURATION } from "../constants";
import { TRAY_KEYBOARD_FOLLOW_MAX_MS } from "./with-tray-keyboard-follow";
import type {
  TrayKeyboardGate,
  TrayKeyboardLayoutHold,
} from "../transition/keyboard-gate";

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

// whether the sheet has landed, nothing of it still moves natively with the keyboard
export const isTrayKeyboardHoldSettled = (
  hold: TrayKeyboardLayoutHold | undefined,
) => {
  "worklet";

  return (
    hold === undefined ||
    (Math.abs(hold.offset.value + hold.compensation.value) < 0.001 &&
      hold.journey.turnedTo.value < 0)
  );
};

// where a boundary keeps the shell's top edge right now, null when its frame is its own
export const resolveTrayKeyboardHeldTop = (
  hold: TrayKeyboardLayoutHold | undefined,
) => {
  "worklet";

  if (hold === undefined) {
    return null;
  }

  const frameTop = hold.frameTop.value;

  return frameTop >= 0 &&
    (Math.abs(hold.offset.value + hold.compensation.value) >= 0.001 ||
      hold.journey.holdsFrame.value === 1)
    ? frameTop
    : null;
};

// notes both ends of a step that holds its height, called with the offset it starts from still in place
export const startTrayKeyboardJourney = (
  hold: TrayKeyboardLayoutHold,
  heading: number,
  offset: number,
  contentOffset: number,
) => {
  "worklet";

  const { journey } = hold;

  // laying out twice before the keyboard leaves still starts from the same end
  if (journey.unfinished.value !== 1 || journey.heading.value !== heading) {
    journey.rest.value = hold.offset.value;
    journey.restContent.value = hold.contentOffset.value;
  }

  journey.unfinished.value = 1;
  journey.heading.value = heading;
  journey.aimed.value = offset;
  journey.aimedContent.value = contentOffset;
  journey.turnedTo.value = -1;
  journey.holdsFrame.value = 0;
};

export const endTrayKeyboardJourney = (hold: TrayKeyboardLayoutHold) => {
  "worklet";

  hold.journey.unfinished.value = 0;
  hold.journey.turnedTo.value = -1;
  hold.journey.holdsFrame.value = 0;
};

// Android, a step takes over a keyboard that is partway, both offsets keep their weight, so the sheet goes on along the same line to whichever end the keyboard now heads for, answers how far the frame has to move for that so nothing on screen does
export const turnTrayKeyboardJourney = (
  hold: TrayKeyboardLayoutHold,
  heading: number,
) => {
  "worklet";

  const { journey } = hold;
  const same = journey.heading.value === heading;
  const offset = same ? journey.aimed.value : journey.rest.value;
  const contentOffset = same
    ? journey.aimedContent.value
    : journey.restContent.value;
  const shift = offset + hold.compensation.value;
  const contentShift = contentOffset + hold.contentCompensation.value;

  hold.offset.value = offset;
  hold.compensation.value = -offset;
  hold.contentOffset.value = contentOffset;
  hold.contentCompensation.value = -contentOffset;
  journey.turnedTo.value = heading;

  return { shift, contentShift };
};

// iOS runs every keyboard on one curve, Android's differ by phone and keyboard and end when it says so
const hasTrayKeyboardLanded = (gate: TrayKeyboardGate, elapsed: number) => {
  "worklet";

  return gate.hold?.reportsFrames
    ? Math.abs(gate.keyboardProgress.value - gate.armedTarget.value) < 0.00001 ||
        elapsed >= TRAY_KEYBOARD_FOLLOW_MAX_MS
    : elapsed >= TRAY_KEYBOARD_CURVE_DURATION;
};

// a keyboard that gave up on its way leaves the sheet where it started
const missedTrayKeyboardEnd = (gate: TrayKeyboardGate) => {
  "worklet";

  return (
    gate.hold?.reportsFrames === true &&
    Math.abs(gate.keyboardProgress.value - gate.armedTarget.value) > 0.5
  );
};

// keeps one edge of the sheet's frame still while the sheet moves natively with the keyboard, then gives it its new place once the keyboard has landed, the animation it wraps keeps running underneath for everything that reads the transition's progress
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
          !hasTrayKeyboardLanded(gate, now - startedAt.value)
        ) {
          return false;
        }

        // Reanimated ends a layout animation without drawing its last frame, so the new place gets a frame of its own first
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

interface TrayKeyboardBoundaryHoldAnimation
  extends Animation<TrayKeyboardBoundaryHoldAnimation> {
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

// a fullscreen boundary whose shell moves natively with the keyboard, its progress runs as before for the sides and the content's fade, and the shell gets its new frame in the frame the progress ends on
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
        // the gate stopped waiting, or no field asked for the keyboard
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

        // on iOS the boundary's own clock ends with the keyboard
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
