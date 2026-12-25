// a sheet dimension on a keyboard step moves with the keyboard's own progress
import { describe, expect, it, jest } from "@jest/globals";
import type {
  AnimatableValue,
  AnimationObject,
  SharedValue,
} from "react-native-reanimated";
import {
  resolveTrayKeyboardFraction,
  TRAY_KEYBOARD_FOLLOW_STALL_MS,
  withTrayKeyboardFollow,
} from "../with-tray-keyboard-follow";
import type { TrayKeyboardGate } from "../../transition/keyboard-gate";

jest.mock("react-native-reanimated", () => {
  const Reanimated = jest.requireActual(
    "react-native-reanimated/mock",
  ) as Record<string, unknown>;

  return {
    ...Reanimated,
    defineAnimation: (_starting: unknown, factory: () => unknown) => factory(),
  };
});

const shared = (value: number) => ({ value }) as SharedValue<number>;

// a keyboard gate armed for one step, target 0 puts the keyboard away and 1 brings it up
const gateFor = (target: number, progress: number, openedBy = 1) =>
  ({
    armedGeneration: shared(4),
    startedGeneration: shared(4),
    armedTarget: shared(target),
    keyboardProgress: shared(progress),
    openedBy: shared(openedBy),
  }) as unknown as TrayKeyboardGate;

// the sheet's own curve, linear over 100 ms so a fallback is easy to read
const fallbackCurve = (target: number) => {
  let from = 0;
  let startedAt = 0;
  const animation: AnimationObject<number> = {
    current: 0,
    onStart: (
      current: AnimationObject<number>,
      value: AnimatableValue,
      now: number,
    ) => {
      from = value as number;
      startedAt = now;
      current.current = from;
    },
    onFrame: (current: AnimationObject<number>, now: number) => {
      const t = Math.min(1, (now - startedAt) / 100);
      current.current = from + (target - from) * t;
      return t >= 1;
    },
  };

  return animation;
};

const follow = (gate: TrayKeyboardGate, source = 400, target = 600) =>
  withTrayKeyboardFollow(
    fallbackCurve(target) as unknown as number,
    source,
    target,
    gate,
  ) as unknown as AnimationObject<number>;

describe("keyboard fraction", () => {
  it("measures a hide from 1 to 0 and a show from 0 to 1", () => {
    expect(resolveTrayKeyboardFraction(1, 0)).toBe(0);
    expect(resolveTrayKeyboardFraction(0.25, 0)).toBe(0.75);
    expect(resolveTrayKeyboardFraction(0.25, 1)).toBe(0.25);
    expect(resolveTrayKeyboardFraction(-0.2, 1)).toBe(0);
  });
});

describe("withTrayKeyboardFollow", () => {
  it("grows the sheet on the keyboard's progress while it goes away", () => {
    const gate = gateFor(0, 1);
    const animation = follow(gate);

    animation.onStart(animation, 400, 0, null as never);

    gate.keyboardProgress.value = 0.9;
    expect(animation.onFrame(animation, 16)).toBe(false);
    expect(animation.current).toBeCloseTo(420);

    gate.keyboardProgress.value = 0.48;
    expect(animation.onFrame(animation, 33)).toBe(false);
    expect(animation.current).toBeCloseTo(504);

    gate.keyboardProgress.value = 0;
    // the target is drawn before the animation ends
    expect(animation.onFrame(animation, 300)).toBe(false);
    expect(animation.current).toBe(600);
    expect(animation.onFrame(animation, 316)).toBe(true);
    expect(animation.current).toBe(600);
  });

  it("covers the rest of a keyboard brought up before the step rendered", () => {
    // the warm-up keyboard is 40% up when the new step's layout starts
    const gate = gateFor(1, 0.4);
    const animation = follow(gate, 600, 400);

    animation.onStart(animation, 600, 0, null as never);
    expect(animation.onFrame(animation, 1)).toBe(false);
    expect(animation.current).toBeCloseTo(600);

    gate.keyboardProgress.value = 0.7;
    animation.onFrame(animation, 16);
    expect(animation.current).toBeCloseTo(500);

    gate.keyboardProgress.value = 1;
    expect(animation.onFrame(animation, 33)).toBe(false);
    expect(animation.current).toBe(400);
    expect(animation.onFrame(animation, 50)).toBe(true);
  });

  it("follows a keyboard coming up", () => {
    const gate = gateFor(1, 0);
    const animation = follow(gate, 600, 400);

    animation.onStart(animation, 600, 0, null as never);
    gate.keyboardProgress.value = 0.5;
    animation.onFrame(animation, 16);

    expect(animation.current).toBeCloseTo(500);
  });

  it("never moves back while the keyboard settles", () => {
    const gate = gateFor(0, 1);
    const animation = follow(gate);

    animation.onStart(animation, 400, 0, null as never);
    gate.keyboardProgress.value = 0.4;
    animation.onFrame(animation, 16);
    gate.keyboardProgress.value = 0.45;
    animation.onFrame(animation, 33);

    expect(animation.current).toBeCloseTo(520);
  });

  it("uses the sheet's own curve when the keyboard is already put away", () => {
    // a keyboard step left without ever focusing its field
    const gate = gateFor(0, 0);
    const animation = follow(gate);

    animation.onStart(animation, 400, 0, null as never);
    animation.onFrame(animation, 50);

    expect(animation.current).toBeCloseTo(500);
    expect(animation.onFrame(animation, 100)).toBe(true);
  });

  it("uses the sheet's own curve when the gate gave up on a keyboard that never came", () => {
    const gate = gateFor(1, 0, 3);
    const animation = follow(gate);

    animation.onStart(animation, 400, 0, null as never);
    animation.onFrame(animation, 50);

    expect(animation.current).toBeCloseTo(500);
  });

  it("uses the sheet's own curve at once for a keyboard step whose field never focuses", () => {
    const gate = gateFor(1, 0, 4);
    const animation = follow(gate);

    animation.onStart(animation, 400, 0, null as never);
    animation.onFrame(animation, 50);

    expect(animation.current).toBeCloseTo(500);
  });

  it("falls back to the sheet's curve when a started keyboard stalls", () => {
    const gate = gateFor(0, 1);
    const animation = follow(gate);

    animation.onStart(animation, 400, 0, null as never);
    expect(animation.onFrame(animation, 16)).toBe(false);
    expect(animation.current).toBe(400);

    animation.onFrame(animation, TRAY_KEYBOARD_FOLLOW_STALL_MS + 1);
    animation.onFrame(animation, TRAY_KEYBOARD_FOLLOW_STALL_MS + 51);

    expect(animation.current).toBeCloseTo(500);
  });

  it("lets a later follower cover the same stretch as the sheet", () => {
    const gate = {
      ...gateFor(1, 0.4),
      followFrom: shared(0),
      followFromGeneration: shared(0),
    } as unknown as TrayKeyboardGate;
    const sheet = follow(gate, 600, 400);
    const backing = follow(gate, 100, 0);

    sheet.onStart(sheet, 600, 0, null as never);
    // the follower joins a frame later, after the keyboard moved on
    gate.keyboardProgress.value = 0.55;
    backing.onStart(backing, 100, 16, null as never);

    gate.keyboardProgress.value = 0.7;
    sheet.onFrame(sheet, 33);
    backing.onFrame(backing, 33);

    expect(sheet.current).toBeCloseTo(500);
    expect(backing.current).toBeCloseTo(50);
  });
});
