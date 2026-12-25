// plays a fullscreen boundary frame by frame, the keyboard's part as iOS moves it and the shell's frame as its styles give it, and checks where the shell's edges and its content are on screen
import { describe, expect, it, jest } from "@jest/globals";
import React from "react";
import type { SharedValue } from "react-native-reanimated";
import TestRenderer, { act } from "react-test-renderer";
import { HORIZONTAL_MARGIN, SCREEN_HEIGHT } from "../../constants";
import type { TrayKeyboardGate } from "../../transition-start";
import { resolveBoundaryShellStyle } from "../frame-style-math";
import { resolveReversedBoundaryProgress } from "../reversed-boundary";
import { useBoundaryClockStart } from "../use-boundary-clock-start";
import { resolveTrayKeyboardHeldTop } from "../with-tray-keyboard-hold";

const mockReaction: { run: () => void } = { run: () => {} };
const mockCalls: (() => void)[] = [];

jest.mock("react-native-reanimated", () => ({
  Easing: { bezier: () => (value: number) => value },
  interpolate: (value: number, [a, b]: number[], [from, to]: number[]) =>
    from + ((to - from) * (value - a)) / (b - a),
  defineAnimation: (_starting: unknown, factory: () => unknown) => factory(),
  useAnimatedReaction: (prepare: () => unknown, react: (value: unknown) => void) => {
    mockReaction.run = () => react(prepare());
  },
  withTiming: (
    target: number,
    config: { duration: number; easing: (t: number) => number },
  ) => {
    let from = 0;
    let startedAt = 0;
    return {
      current: 0,
      onStart: (_a: unknown, value: number, now: number) => {
        from = value;
        startedAt = now;
      },
      onFrame: (a: { current: number }, now: number) => {
        const t = Math.min(1, (now - startedAt) / config.duration);
        a.current = t >= 1 ? target : from + (target - from) * config.easing(t);
        return t >= 1;
      },
    };
  },
}));
jest.mock("react-native-worklets", () => ({
  scheduleOnRN: (callback: (...args: unknown[]) => void, ...args: unknown[]) =>
    mockCalls.push(() => callback(...args)),
}));

const FRAME = 1000 / 60;
const LIFT = 306;
const SHEET = 345;
const SAFE_TOP = 59;
const SHEET_TOP = SCREEN_HEIGHT - HORIZONTAL_MARGIN - SHEET;
const shared = <T,>(value: T) => ({ value }) as SharedValue<T>;
const travel = (ms: number) =>
  ms <= 0 ? 0 : 1 - (1 + 0.02324 * ms) * Math.exp(-0.02324 * ms);

type Playing = {
  current: number;
  onStart: (a: Playing, value: number, now: number, previous: null) => void;
  onFrame: (a: Playing, now: number) => boolean;
};

const createTray = () => {
  mockCalls.length = 0;
  let now = 1000;
  let fullScreen = true;
  let generation = 0;
  let armedAt = Infinity;
  let animation: Playing | null = null;
  let shown = 0;
  let move = { from: 0, to: 0, at: 0 };
  const native = { up: 0, down: 0, contentUp: 0, contentDown: 0 };
  const playedFrom = { offset: 0, content: 0 };
  const played = (kind: "offset" | "content") => {
    const end =
      kind === "offset"
        ? move.to === 1 ? native.up : native.down
        : move.to === 1 ? native.contentUp : native.contentDown;
    return playedFrom[kind] + (end - playedFrom[kind]) * travel(now - move.at);
  };
  const hold = {
    generation: shared(0),
    offset: shared(0),
    compensation: shared(0),
    contentOffset: shared(0),
    contentCompensation: shared(0),
    frameTop: shared(-1),
    contentTop: shared(0),
    heldGeneration: shared(0),
    onSettled: (offset: number, content: number) => {
      native.up = native.down = offset;
      native.contentUp = native.contentDown = content;
    },
  };
  let comes = true;
  const gate = {
    armedGeneration: shared(0),
    startedGeneration: shared(0),
    armedTarget: shared(0),
    keyboardProgress: shared(0),
    focusRequestedGeneration: shared(0),
    openedBy: shared(0),
    openedAt: shared(0),
    hold,
    onLayoutReady: (_generation: number, offset?: number, content?: number) => {
      if (offset !== undefined && gate.armedTarget.value === 1) {
        native.up = offset;
        native.contentUp = content ?? 0;
      } else if (offset !== undefined) {
        native.down = offset;
        native.contentDown = content ?? 0;
      }
      armedAt = comes ? now + FRAME * 2 : Infinity;
    },
  };
  const clock = {
    boundaryActive: shared(false),
    morphStartedGeneration: shared(0),
    morphProgress: { value: 1 } as unknown as SharedValue<number>,
    transitionStartedGeneration: shared(0),
    transitionStartedAt: shared(0),
    transitionLayoutStartedGeneration: shared(0),
    transitionCompletedGeneration: shared(0),
  };
  const safeSource = shared(SAFE_TOP);
  const safeTarget = shared(SAFE_TOP);
  const Probe = ({ step, enters }: { step: number; enters: boolean }) => {
    useBoundaryClockStart({
      ...clock,
      contentCommittedGeneration: undefined,
      waitForContentCommit: false,
      transitionGeneration: step,
      entersFullScreen: enters,
      keyboardGate: gate as unknown as TrayKeyboardGate,
      keyboardCarrySheetHeight: SHEET,
      keyboardHoldSheet: {
        contentHeight: SHEET - 80,
        footerHeight: { value: 80 },
        hasFooter: { value: true },
      },
      sourceSafeAreaTop: safeSource,
      destinationSafeAreaTop: safeTarget,
    });
    return null;
  };
  let renderer: TestRenderer.ReactTestRenderer | null = null;

  const look = () => {
    const progress = clock.morphProgress.value;
    const own = resolveBoundaryShellStyle({
      progress,
      sourceFullScreen: !fullScreen,
      targetFullScreen: fullScreen,
      sourceHeight: fullScreen ? SHEET : SCREEN_HEIGHT,
      targetHeight: fullScreen ? SCREEN_HEIGHT : SHEET,
      bottomInset: 0,
    });
    const heldTop = resolveTrayKeyboardHeldTop(hold);
    const frame = {
      top: heldTop ?? own.top,
      height: heldTop === null ? own.height : SCREEN_HEIGHT,
    };
    const inset = own.left;
    const edge = SCREEN_HEIGHT - inset - LIFT * shown;
    const top =
      frame.top - LIFT * shown + played("offset") + hold.compensation.value;
    const safe =
      safeSource.value + (safeTarget.value - safeSource.value) * progress;

    return {
      top,
      edge,
      reach: top + frame.height - edge,
      content:
        top +
        (heldTop === null ? safe : hold.contentTop.value) +
        played("content") +
        hold.contentCompensation.value,
      rest: played("offset") + hold.compensation.value,
      frame,
      shown,
    };
  };

  return {
    look,
    hold,
    native,
    go: (toFullScreen: boolean, keyboardComes = true) => {
      const unfinished =
        clock.transitionCompletedGeneration.value < generation;
      clock.morphProgress.value = unfinished
        ? resolveReversedBoundaryProgress(clock.morphProgress.value)
        : 0;
      animation = null;
      generation += 1;
      fullScreen = toFullScreen;
      comes = keyboardComes;
      safeSource.value = toFullScreen ? 0 : SAFE_TOP;
      safeTarget.value = toFullScreen ? SAFE_TOP : 0;
      gate.armedTarget.value = toFullScreen ? 0 : 1;
      gate.armedGeneration.value = generation;
      gate.focusRequestedGeneration.value = generation;
      gate.openedBy.value = 0;
      hold.generation.value = generation;
      clock.boundaryActive.value = true;
      act(() => {
        const element = <Probe step={generation} enters={toFullScreen} />;
        if (renderer) renderer.update(element);
        else renderer = TestRenderer.create(element);
      });
      const before = clock.morphProgress.value;
      mockReaction.run();
      animation = clock.morphProgress.value as unknown as Playing;
      clock.morphProgress.value = before;
      animation.onStart(animation, before, now, null);
      mockCalls.splice(0).forEach((call) => call());
    },
    tick: () => {
      now += FRAME;
      if (now >= armedAt) {
        armedAt = Infinity;
        playedFrom.offset = played("offset");
        playedFrom.content = played("content");
        move = { from: shown, to: gate.armedTarget.value, at: now };
        gate.keyboardProgress.value = gate.armedTarget.value;
        gate.startedGeneration.value = gate.armedGeneration.value;
        gate.openedBy.value = 1;
      }
      shown = move.from + (move.to - move.from) * travel(now - move.at);
      if (animation) {
        const finished = animation.onFrame(animation, now);
        clock.morphProgress.value = animation.current;
        if (finished) animation = null;
      }
      const seen = look();
      mockCalls.splice(0).forEach((call) => call());
      return seen;
    },
  };
};

const play = (tray: ReturnType<typeof createTray>, frames: number) =>
  Array.from({ length: frames }, () => tray.tick());
const worstWay = (values: number[]) => {
  const direction = Math.sign(values[values.length - 1] - values[0]);
  let furthest = values[0] * direction;
  return values.reduce((worst, value) => {
    furthest = Math.max(furthest, value * direction);
    return Math.max(worst, furthest - value * direction);
  }, 0);
};
const expectSettled = (
  tray: ReturnType<typeof createTray>,
  fullScreen: boolean,
) => {
  const end = tray.look();
  expect(end.rest).toBeCloseTo(0, 2);
  expect(end.frame).toEqual(
    fullScreen
      ? { top: 0, height: SCREEN_HEIGHT }
      : { top: SHEET_TOP, height: SHEET },
  );
  expect(end.content - end.top).toBeCloseTo(fullScreen ? SAFE_TOP : 0, 2);
};

describe("fullscreen boundary on the keyboard's own animation", () => {
  it("goes in and out on one curve, trip after trip", () => {
    const tray = createTray();

    [false, true, false, true, false].forEach((toFullScreen) => {
      const before = tray.look();
      tray.go(toFullScreen);
      expect(tray.look().top).toBeCloseTo(before.top, 2);
      const frames = [before, ...play(tray, 60)];

      expect(worstWay(frames.map(({ top }) => top))).toBeLessThan(0.3);
      expect(worstWay(frames.map(({ content }) => content))).toBeLessThan(0.3);
      frames.forEach(({ top, content, reach, shown }) => {
        expect(top).toBeCloseTo((SHEET_TOP - LIFT) * shown, 0);
        expect(content - top).toBeCloseTo(SAFE_TOP * (1 - shown), 0);
        // a thousandth of the travel is left when the shell lands
        expect(reach).toBeGreaterThan(-SHEET_TOP / 1000);
      });
      expectSettled(tray, toFullScreen);
    });
  });

  it("turns around half way without a jump", () => {
    const tray = createTray();
    tray.go(false);
    play(tray, 9);
    const before = tray.look();
    tray.go(true);
    expect(tray.look().top).toBeCloseTo(before.top, 2);
    expect(tray.look().content).toBeCloseTo(before.content, 2);
    const tops = play(tray, 60).map(({ top }) => top);
    // no faster than the keyboard's own fastest frame
    const fastest = Math.max(
      ...Array.from({ length: 30 }, (_, frame) =>
        travel((frame + 1) * FRAME) - travel(frame * FRAME)),
    );
    tops.reduce((last, top) => {
      expect(Math.abs(top - last)).toBeLessThan(
        fastest * (SHEET_TOP - LIFT) * 1.05,
      );
      return top;
    }, before.top);
    expectSettled(tray, true);
    tray.go(false);
    play(tray, 60);
    expectSettled(tray, false);
  });

  it("still gets to the sheet when no keyboard comes", () => {
    const tray = createTray();
    tray.go(false, false);
    const tops = play(tray, 90).map(({ top }) => top);
    expect(worstWay(tops)).toBeLessThan(0.01);
    expect(tray.native).toEqual({ up: 0, down: 0, contentUp: 0, contentDown: 0 });
    expectSettled(tray, false);
  });
});
