import React from "react";
import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import TestRenderer, { act } from "react-test-renderer";
import type { SharedValue } from "react-native-reanimated";
import {
  TRAY_KEYBOARD_MAX_WAIT_MS,
  type TrayKeyboardGate,
} from "../../transition-start";
import {
  FULL_SCREEN_LAYOUT_DURATION,
  TRAY_KEYBOARD_CURVE_DURATION,
} from "../../constants";
import { trayKeyboardEasing } from "../keyboard-easing";
import { useBoundaryClockStart } from "../use-boundary-clock-start";

const mockTiming = { duration: 0 };
const mockReaction: { run: () => void } = { run: () => {} };

// run the reaction and the higher-order animation by hand, frame by frame
jest.mock("react-native-reanimated", () => {
  return {
    Easing: { bezier: () => ({ factory: () => (value: number) => value }) },
    defineAnimation: (_starting: unknown, factory: () => unknown) => factory(),
    useAnimatedReaction: (prepare: () => unknown, react: (value: unknown) => void) => {
      mockReaction.run = () => react(prepare());
    },
    // linear over 100 ms so progress reads as elapsed time
    withTiming: (_target: number, config: { duration: number }) => {
      mockTiming.duration = config.duration;
      let startedAt = 0;
      return {
        current: 0,
        onStart: (_animation: unknown, _value: number, now: number) => {
          startedAt = now;
        },
        onFrame: (animation: { current: number }, now: number) => {
          animation.current = (now - startedAt) / 100;
          return false;
        },
      };
    },
  };
});

jest.mock("react-native-worklets", () => ({
  scheduleOnRN: (callback: (...args: unknown[]) => void, ...args: unknown[]) =>
    callback(...args),
}));

const shared = <T,>(value: T) => ({ value }) as SharedValue<T>;
const GENERATION = 3;

type HeldAnimation = {
  current: number;
  onStart: (a: HeldAnimation, value: number, now: number, previous: null) => void;
  onFrame: (a: HeldAnimation, now: number) => boolean;
};

const start = (gate: Partial<TrayKeyboardGate>) => {
  const morphProgress = shared<unknown>(0);
  const keyboardGate = {
    armedGeneration: shared(GENERATION),
    startedGeneration: shared(0),
    armedTarget: shared(1),
    keyboardProgress: shared(0),
    focusRequestedGeneration: shared(GENERATION),
    ...gate,
  } as TrayKeyboardGate;
  const Probe = () => {
    useBoundaryClockStart({
      boundaryActive: shared(true),
      morphStartedGeneration: shared(0),
      morphProgress: morphProgress as SharedValue<number>,
      transitionStartedGeneration: shared(0),
      transitionStartedAt: shared(0),
      transitionLayoutStartedGeneration: shared(0),
      transitionCompletedGeneration: shared(0),
      contentCommittedGeneration: undefined,
      waitForContentCommit: false,
      transitionGeneration: GENERATION,
      entersFullScreen: true,
      keyboardGate,
    });
    return null;
  };

  act(() => {
    TestRenderer.create(<Probe />);
  });
  mockReaction.run();

  const animation = morphProgress.value as HeldAnimation;
  animation.onStart(animation, 0, 100, null);

  return { animation, keyboardGate };
};

describe("fullscreen boundary clock with the keyboard", () => {
  beforeEach(() => {
    mockReaction.run = () => {};
  });

  it("holds until the keyboard starts, then starts its clock on that frame", () => {
    const { animation, keyboardGate } = start({});

    animation.onFrame(animation, 116);
    expect(animation.current).toBe(0);

    keyboardGate.startedGeneration.value = GENERATION;
    animation.onFrame(animation, 133);
    expect(animation.current).toBe(0);
    animation.onFrame(animation, 150);
    expect(animation.current).toBeCloseTo(0.17);
  });

  it("moves at once when no field asked for the keyboard", () => {
    const { animation } = start({ focusRequestedGeneration: shared(0) });

    animation.onFrame(animation, 116);
    expect(animation.current).toBeCloseTo(0.16);
  });

  it("never waits past the limit for a keyboard that does not come", () => {
    const { animation } = start({});

    animation.onFrame(animation, 100 + TRAY_KEYBOARD_MAX_WAIT_MS + 1);
    animation.onFrame(animation, 100 + TRAY_KEYBOARD_MAX_WAIT_MS + 18);
    expect(animation.current).toBeCloseTo(0.17);
  });

  it("does not wait for a boundary the gate is not armed for", () => {
    const { animation } = start({ armedGeneration: shared(GENERATION - 1) });

    animation.onFrame(animation, 116);
    expect(animation.current).toBeCloseTo(0.16);
  });

  it("dismisses the keyboard when a boundary that puts it away is ready to move", () => {
    const onLayoutReady = jest.fn();
    const { animation, keyboardGate } = start({
      armedTarget: shared(0),
      keyboardProgress: shared(1),
      onLayoutReady,
    });

    expect(onLayoutReady).toHaveBeenCalledWith(GENERATION);
    animation.onFrame(animation, 116);
    expect(animation.current).toBe(0);

    keyboardGate.keyboardProgress.value = 0;
    animation.onFrame(animation, 133);
    animation.onFrame(animation, 150);
    expect(animation.current).toBeCloseTo(0.17);
  });

  it("runs the keyboard's curve only when the keyboard moves with it", () => {
    start({});
    expect(mockTiming.duration).toBe(TRAY_KEYBOARD_CURVE_DURATION);

    start({ armedTarget: shared(0), keyboardProgress: shared(1) });
    expect(mockTiming.duration).toBe(TRAY_KEYBOARD_CURVE_DURATION);

    // no field asked for it, it is already down, or this boundary is not its own
    start({ focusRequestedGeneration: shared(0) });
    expect(mockTiming.duration).toBe(FULL_SCREEN_LAYOUT_DURATION);
    start({ armedTarget: shared(0), keyboardProgress: shared(0) });
    expect(mockTiming.duration).toBe(FULL_SCREEN_LAYOUT_DURATION);
    start({ armedGeneration: shared(GENERATION - 1) });
    expect(mockTiming.duration).toBe(FULL_SCREEN_LAYOUT_DURATION);
  });
});

describe("keyboard easing", () => {
  it("starts at zero, lands exactly on one and never overshoots", () => {
    const samples = Array.from({ length: 101 }, (_, index) =>
      trayKeyboardEasing(index / 100),
    );

    expect(samples[0]).toBe(0);
    expect(samples[100]).toBe(1);
    samples.forEach((value, index) => {
      expect(value).toBeLessThanOrEqual(1);
      expect(value).toBeGreaterThanOrEqual(samples[index - 1] ?? 0);
    });
  });
});
