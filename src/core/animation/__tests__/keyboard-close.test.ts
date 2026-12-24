import { describe, expect, it, jest } from "@jest/globals";
import type { SharedValue } from "react-native-reanimated";

jest.mock("react-native-reanimated", () => ({
  defineAnimation: (_next: unknown, factory: () => unknown) => factory(),
}));

// eslint-disable-next-line import/first
import { withTrayKeyboardClose } from "../with-tray-keyboard-close";

type Runner = {
  current: number;
  onStart: (a: Runner, value: number, now: number, previous: null) => void;
  onFrame: (a: Runner, now: number) => boolean;
};

// moves one point per millisecond from its start
const linear = () => {
  let startedAt = 0;
  let from = 0;

  return {
    current: 0,
    onStart: (animation: Runner, value: number, now: number) => {
      startedAt = now;
      from = value;
      animation.current = value;
    },
    onFrame: (animation: Runner, now: number) => {
      animation.current = from + (now - startedAt);
      return false;
    },
  };
};

const start = (keyboard: { value: number }, dragged = 0) => {
  const animation = withTrayKeyboardClose(
    linear() as unknown as number,
    keyboard as SharedValue<number>,
  ) as unknown as Runner;
  animation.onStart(animation, dragged, 1000, null);

  return (now: number) => {
    animation.onFrame(animation, now);
    return animation.current;
  };
};

describe("closing a tray that sits on the keyboard", () => {
  it("stays put until the keyboard starts down, then leaves from there", () => {
    const keyboard = { value: 1 };
    const at = start(keyboard, 60);

    expect(at(1016)).toBe(60);
    expect(at(1048)).toBe(60);

    keyboard.value = 0;
    expect(at(1064)).toBe(60);
    expect(at(1080)).toBe(76);
  });

  it("leaves anyway when the keyboard never moves", () => {
    const at = start({ value: 1 });

    expect(at(1100)).toBe(0);
    at(1121);
    expect(at(1137)).toBe(16);
  });

  it("leaves at once when the keyboard already started", () => {
    const at = start({ value: 0 });

    at(1016);
    expect(at(1032)).toBe(16);
  });
});
