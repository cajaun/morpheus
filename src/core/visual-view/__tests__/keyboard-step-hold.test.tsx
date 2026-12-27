// the keyboard starts only once native has the offset it is going to carry
import { describe, expect, it, jest } from "@jest/globals";
import React from "react";
import { Animated } from "react-native";
import TestRenderer, { act } from "react-test-renderer";
import { useTrayKeyboardStepHold } from "../keyboard-step-hold";

const setup = () => {
  let hold!: ReturnType<typeof useTrayKeyboardStepHold>;
  const answers: (() => void)[] = [];
  jest.spyOn(Animated, "timing").mockImplementation(
    () =>
      ({
        start: (done?: () => void) => {
          if (done) answers.push(done);
        },
      }) as never,
  );
  const Probe = ({ generation }: { generation: number }) => {
    hold = useTrayKeyboardStepHold(generation);
    return null;
  };
  let renderer!: TestRenderer.ReactTestRenderer;
  act(() => {
    renderer = TestRenderer.create(<Probe generation={1} />);
  });
  const valueOf = (value: Animated.Value) =>
    (value as unknown as { __getValue: () => number }).__getValue();

  return {
    get hold() {
      return hold;
    },
    answers,
    valueOf,
    step: (generation: number) =>
      act(() => renderer.update(<Probe generation={generation} />)),
  };
};

describe("keyboard step hold", () => {
  it("sets the end the keyboard is heading for and waits for native", () => {
    const test = setup();
    const start = jest.fn();
    test.hold.aim(1, 208, undefined, start);

    expect(test.valueOf(test.hold.context.up)).toBe(208);
    expect(test.valueOf(test.hold.context.down)).toBe(0);
    expect(start).not.toHaveBeenCalled();
    test.answers[0]();
    expect(start).toHaveBeenCalledTimes(1);
  });

  it("starts at once when nothing changes", () => {
    const test = setup();
    const start = jest.fn();
    test.hold.aim(1, undefined, undefined, start);
    expect(start).toHaveBeenCalledTimes(1);
  });

  it("keeps the keyboard request of a step that lays out twice", () => {
    const test = setup();
    const start = jest.fn();
    test.hold.aim(1, 208, undefined, start);
    test.hold.aim(1, 180, undefined, () => {});
    test.answers.forEach((answer) => answer());
    expect(start).toHaveBeenCalledTimes(1);
  });

  it("aims the sheet and its content for a fullscreen boundary", () => {
    const test = setup();
    const start = jest.fn();
    test.hold.aim(1, 173, -59, start);
    expect(test.valueOf(test.hold.context.up)).toBe(173);
    expect(test.valueOf(test.hold.context.contentUp)).toBe(-59);
    expect(test.valueOf(test.hold.context.contentDown)).toBe(0);
    expect(start).not.toHaveBeenCalled();
    test.answers[0]();
    expect(start).toHaveBeenCalledTimes(1);
  });

  it("covers the bottom edge until the height has landed", () => {
    const test = setup();
    expect(test.hold.context.moving).toBe(true);
    test.hold.aim(1, 208, undefined, () => {});
    act(() => test.hold.keyboardLanded(1));
    expect(test.hold.context.moving).toBe(true);
    act(() => test.hold.layout.onSettled(208, 0));
    expect(test.hold.context.moving).toBe(false);
    expect(test.valueOf(test.hold.context.down)).toBe(208);
    test.step(2);
    expect(test.hold.context.moving).toBe(true);
    // the step before reports its keyboard late
    act(() => test.hold.keyboardLanded(1));
    expect(test.hold.context.moving).toBe(true);
    act(() => test.hold.keyboardLanded(2));
    expect(test.hold.context.moving).toBe(false);
  });

  it("lets a native clock finish before it lands", () => {
    const test = setup();
    const started = jest.fn();
    test.hold.glide(173, -59, started);
    expect(started).toHaveBeenCalledTimes(1);
    act(() => test.hold.layout.onSettled(173, -59));
    expect(test.valueOf(test.hold.context.up)).toBe(0);
    expect(test.hold.context.moving).toBe(true);
    act(() => test.answers.forEach((answer) => answer()));
    expect(test.valueOf(test.hold.context.up)).toBe(173);
    expect(test.valueOf(test.hold.context.contentDown)).toBe(-59);
    expect(test.hold.context.moving).toBe(false);
  });

  it("gives up a clock another landing takes over", () => {
    const test = setup();
    test.hold.glide(173, -59, () => {});
    act(() => test.hold.layout.onSettled(0, 0));
    act(() => test.answers.forEach((answer) => answer()));
    expect(test.valueOf(test.hold.context.up)).toBe(0);
    expect(test.hold.context.moving).toBe(false);
  });
});
