import React from "react";
import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import TestRenderer, { act } from "react-test-renderer";
import type { SharedValue } from "react-native-reanimated";
import type { TrayKeyboardGate } from "../../transition-start";
import { TRAY_KEYBOARD_CURVE_DURATION } from "../../constants";
import { useKeyboardBoundaryStart } from "../use-keyboard-boundary-start";

type Clock = {
  current: number;
  onStart: (a: Clock, value: number, now: number, previous: null) => void;
  onFrame: (a: Clock, now: number) => boolean;
  callback: (finished: boolean) => void;
};

// the animation clock, nowhere near performance.now, as on a phone that has slept
const mockNow = 5_000_000;
const mockClocks: Clock[] = [];
// the height the probe view was last committed with
const mockProbe = { height: 0 };
// one entry per flush, false while a React commit holds Reanimated's back
let mockCommits: boolean[] = [];
let mockFinalFrames: number[] = [];

jest.mock("react-native-reanimated", () => {
  const react = jest.requireActual("react") as typeof React;

  // starts an assigned animation at once, as the UI runtime does
  const createSharedValue = (initial: unknown) => {
    let current = initial;

    return {
      get value() {
        return current;
      },
      set value(next: unknown) {
        const animation = next as Clock;

        if (typeof next === "object" && next !== null && "onStart" in next) {
          mockClocks.push(animation);
          animation.onStart(animation, current as number, mockNow, null);
          return;
        }

        current = next;
      },
    };
  };

  return {
    measure: () => ({ height: mockProbe.height }),
    useAnimatedRef: () => react.useRef(null).current,
    defineAnimation: (_starting: unknown, factory: () => unknown) => factory(),
    useSharedValue: (value: unknown) => {
      const ref = react.useRef<unknown>(null);
      ref.current ??= createSharedValue(value);
      return ref.current;
    },
    withTiming: (
      _target: number,
      config: { duration: number },
      callback: (finished: boolean) => void,
    ) => {
      let startedAt = 0;

      return {
        current: 0,
        callback,
        onStart: (_animation: unknown, _value: number, now: number) => {
          startedAt = now;
        },
        onFrame: (_animation: unknown, now: number) =>
          now - startedAt >= config.duration,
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

const setup = (
  gate: Partial<TrayKeyboardGate> = {},
  values: {
    waiting?: number;
    started?: number;
    completed?: number;
    active?: boolean;
  } = {},
) => {
  const params = {
    boundaryActive: shared(values.active ?? true),
    morphStartedGeneration: shared(values.waiting ?? GENERATION),
    // assigned animations stay readable here
    morphProgress: shared<unknown>(0) as SharedValue<number>,
    sourceSafeAreaTop: shared(0),
    destinationSafeAreaTop: shared(47),
    currentSafeAreaTop: shared(0),
    transitionStartedAt: shared(0),
    transitionStartedGeneration: shared(values.started ?? 0),
    transitionLayoutStartedGeneration: shared(0),
    transitionCompletedGeneration: shared(values.completed ?? 0),
    transitionGeneration: GENERATION,
    keyboardGate: {
      armedGeneration: shared(GENERATION),
      startedGeneration: shared(0),
      armedTarget: shared(1),
      keyboardProgress: shared(0),
      ...gate,
    } as TrayKeyboardGate,
    onTransitionStart: jest.fn(),
    onTransitionComplete: jest.fn(),
  };
  let result!: ReturnType<typeof useKeyboardBoundaryStart>;
  const Probe = () => {
    result = useKeyboardBoundaryStart(params);
    return null;
  };

  act(() => {
    TestRenderer.create(<Probe />);
  });

  const runtime = globalThis as unknown as Record<string, () => void>;
  runtime.__mapperRun = () => {
    if (mockCommits.shift() ?? true) {
      mockProbe.height = result.commitProbe.value;
      mockFinalFrames.push(params.morphProgress.value);
    }
  };

  return { params, result };
};

describe("a fullscreen boundary iOS moves with the keyboard", () => {
  beforeEach(() => {
    mockClocks.length = 0;
    mockProbe.height = 0;
    mockCommits = [];
    mockFinalFrames = [];
  });

  it("puts the boundary at its final frame in the keyboard's start event", () => {
    const { params, result } = setup();

    expect(result.startWithKeyboard(1)).toBe(true);
    expect(params.morphProgress.value).toBe(1);
    expect(params.currentSafeAreaTop.value).toBe(47);
    expect(params.transitionStartedGeneration.value).toBe(GENERATION);
    expect(params.transitionLayoutStartedGeneration.value).toBe(GENERATION);
    expect(result.systemGeneration.value).toBe(GENERATION);
    expect(params.onTransitionStart).toHaveBeenCalledTimes(1);
  });

  it("publishes its start on the animation clock, so the content fades run", () => {
    const { params, result } = setup();

    result.startWithKeyboard(1);
    expect(params.transitionStartedAt.value).toBe(mockNow);
  });

  it("writes the final frame before the event returns", () => {
    const { result } = setup();

    result.startWithKeyboard(1);
    // the first commit only tests the way, the second carries the frame
    expect(mockFinalFrames).toEqual([0, 1]);
  });

  it("touches nothing while a React commit holds Reanimated's back", () => {
    mockCommits = [false];
    const { params, result } = setup();

    expect(result.startWithKeyboard(1)).toBe(false);
    expect(params.morphProgress.value).toBe(0);
    expect(params.transitionStartedGeneration.value).toBe(0);
    expect(mockClocks).toHaveLength(0);
  });

  it("goes back to its own clock when a React commit comes in between", () => {
    mockCommits = [true, false];
    const { params, result } = setup();

    expect(result.startWithKeyboard(1)).toBe(false);
    expect(mockFinalFrames).toEqual([0]);

    const clock = params.morphProgress.value as unknown as Clock;

    expect(result.systemGeneration.value).toBe(0);
    expect(params.currentSafeAreaTop.value).toBe(0);
    clock.onStart(clock, 0, mockNow + 16, null);
    // from the start already published, so it stays with the keyboard and the fades
    expect(
      clock.onFrame(clock, mockNow + TRAY_KEYBOARD_CURVE_DURATION),
    ).toBe(true);
    expect(params.transitionCompletedGeneration.value).toBe(GENERATION);
    expect(params.onTransitionStart).toHaveBeenCalledTimes(1);
  });

  it("keeps the boundary's own clock without Reanimated's flush function", () => {
    const { params, result } = setup();

    delete (globalThis as unknown as Record<string, unknown>).__mapperRun;
    expect(result.startWithKeyboard(1)).toBe(false);
    expect(params.morphProgress.value).toBe(0);
  });

  it("leaves a boundary alone while the sheet still resizes from the step before", () => {
    const { params, result } = setup({}, { started: 2, completed: 1 });

    expect(result.startWithKeyboard(1)).toBe(false);
    expect(params.morphProgress.value).toBe(0);
    expect(mockFinalFrames).toEqual([]);
  });

  it("starts once the step before has settled", () => {
    const { result } = setup({}, { started: 2, completed: 2 });

    expect(result.startWithKeyboard(1)).toBe(true);
  });

  it("completes only once the keyboard's curve has run", () => {
    const { params, result } = setup();

    result.startWithKeyboard(1);
    const clock = mockClocks[0]!;

    expect(
      clock.onFrame(clock, mockNow + TRAY_KEYBOARD_CURVE_DURATION - 1),
    ).toBe(false);
    expect(params.transitionCompletedGeneration.value).toBe(0);

    expect(clock.onFrame(clock, mockNow + TRAY_KEYBOARD_CURVE_DURATION)).toBe(
      true,
    );
    clock.callback(true);
    expect(params.transitionCompletedGeneration.value).toBe(GENERATION);
    expect(params.onTransitionComplete).toHaveBeenCalledWith(
      expect.any(Number),
      GENERATION,
    );
  });

  it("does not complete a boundary that was interrupted", () => {
    const { params, result } = setup();

    result.startWithKeyboard(1);
    mockClocks[0]!.callback(false);
    expect(params.transitionCompletedGeneration.value).toBe(0);
    expect(params.onTransitionComplete).not.toHaveBeenCalled();
  });

  it("starts a boundary that puts the keyboard away", () => {
    const { params, result } = setup({ armedTarget: shared(0) });

    expect(result.startWithKeyboard(0)).toBe(true);
    expect(params.morphProgress.value).toBe(1);
  });

  it.each([
    ["is not laid out yet", {}, { waiting: 0 }, 1],
    ["already runs its own clock", {}, { started: GENERATION }, 1],
    ["is not active", {}, { active: false }, 1],
    ["waits for another step", { armedGeneration: shared(2) }, {}, 1],
    ["expects the keyboard to go the other way", {}, {}, 0],
  ])("leaves a boundary alone when it %s", (_name, gate, values, target) => {
    const { params, result } = setup(gate, values);

    expect(result.startWithKeyboard(target)).toBe(false);
    expect(params.morphProgress.value).toBe(0);
    expect(mockClocks).toHaveLength(0);
  });
});
