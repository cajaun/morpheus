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
import {
  endTrayKeyboardJourney,
  resolveTrayKeyboardHeldTop,
} from "../with-tray-keyboard-hold";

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

// Android reports the keyboard's position every frame and weighs both ends by it, iOS plays the way to the new end by itself
// typesOn says which end has the keyboard, "both" keeps it up and plays the offset on a native clock of its own
type TypesOn = "sheet" | "page" | "both";
const GLIDE = 300;

const createTray = (android: boolean, typesOn: TypesOn = "sheet") => {
  mockCalls.length = 0;
  let now = 1000;
  const stays = typesOn === "both";
  let fullScreen = typesOn !== "page";
  let generation = 0;
  let armedAt = Infinity;
  let animation: Playing | null = null;
  let shown = stays ? 1 : 0;
  // the region above the sheet lifts it by the keyboard, never a page
  const lifts = () => typesOn !== "page" && !(stays && fullScreen);
  const kept = { from: 0, to: 0 };
  let glide = { from: 0, to: 0, contentFrom: 0, contentTo: 0, at: -Infinity };
  let move = { from: 0, to: 0, at: 0 };
  const native = { up: 0, down: 0, contentUp: 0, contentDown: 0 };
  const playedFrom = { offset: 0, content: 0 };
  const played = (kind: "offset" | "content") => {
    if (stays) {
      const share = Math.min(1, Math.max(0, (now - glide.at) / GLIDE));
      return kind === "offset"
        ? glide.from + (glide.to - glide.from) * share
        : glide.contentFrom + (glide.contentTo - glide.contentFrom) * share;
    }

    if (android) {
      return kind === "offset"
        ? native.up * shown + native.down * (1 - shown)
        : native.contentUp * shown + native.contentDown * (1 - shown);
    }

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
    reportsFrames: android,
    journey: {
      unfinished: shared(0),
      heading: shared(0),
      aimed: shared(0),
      rest: shared(0),
      aimedContent: shared(0),
      restContent: shared(0),
      turnedTo: shared(-1),
      holdsFrame: shared(0),
    },
    glide: {
      generation: shared(0),
      shift: shared(0),
      shiftGeneration: shared(0),
    },
    onTurned: () => {},
    onSettled: (offset: number, content: number) => {
      native.up = native.down = offset;
      native.contentUp = native.contentDown = content;
    },
  };
  let comes = true;
  let moveOn = false;
  const gate = {
    armedGeneration: shared(0),
    startedGeneration: shared(0),
    armedTarget: shared(0),
    keyboardProgress: shared(stays ? 1 : 0),
    focusRequestedGeneration: shared(0),
    openedBy: shared(0),
    openedAt: shared(0),
    hold,
    onLayoutReady: (_generation: number, offset?: number, content?: number) => {
      if (stays) {
        if (offset === undefined) return;
        const next = {
          from: played("offset"),
          to: offset,
          contentFrom: played("content"),
          contentTo: content ?? 0,
          // native starts a frame before the UI thread hears of it
          at: now + FRAME,
        };
        glide = next;
        armedAt = now + FRAME * 2;
        return;
      }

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
  const safeSource = shared(fullScreen ? SAFE_TOP : 0);
  const safeTarget = shared(fullScreen ? SAFE_TOP : 0);
  const Probe = ({ step, enters }: { step: number; enters: boolean }) => {
    useBoundaryClockStart({
      ...clock,
      contentCommittedGeneration: undefined,
      waitForContentCommit: false,
      transitionGeneration: step,
      entersFullScreen: enters,
      keyboardGate: gate as unknown as TrayKeyboardGate,
      keyboardCarrySheetHeight: typesOn === "sheet" ? SHEET : undefined,
      keyboardStays: stays,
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
    const lift = lifts() ? LIFT * shown : 0;
    const taken = heldTop !== null
      ? kept.from
      : kept.from + (kept.to - kept.from) * progress;
    const edge = SCREEN_HEIGHT - inset - lift;
    const top =
      frame.top -
      lift +
      played("offset") +
      hold.compensation.value +
      kept.to -
      taken;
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
      moveOn = !stays;
      safeSource.value = toFullScreen ? 0 : SAFE_TOP;
      safeTarget.value = toFullScreen ? SAFE_TOP : 0;
      gate.armedTarget.value =
        stays || toFullScreen === (typesOn === "page") ? 1 : 0;

      if (stays) {
        kept.from = kept.to;
        kept.to += toFullScreen ? -LIFT : LIFT;
        hold.glide.shift.value = kept.to - kept.from;
        hold.glide.shiftGeneration.value = generation;
        hold.glide.generation.value = generation;
      }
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
        gate.startedGeneration.value = gate.armedGeneration.value;
        gate.openedBy.value = 1;
      }
      if (gate.startedGeneration.value === gate.armedGeneration.value && moveOn) {
        moveOn = false;
        playedFrom.offset = played("offset");
        playedFrom.content = played("content");
        move = { from: shown, to: gate.armedTarget.value, at: now };
        if (!android) gate.keyboardProgress.value = gate.armedTarget.value;
      }
      if (!stays) shown = move.from + (move.to - move.from) * travel(now - move.at);
      if (android && !stays) {
        // it says when it has arrived
        if (Math.abs(shown - move.to) < 0.0005 && shown !== move.to) {
          shown = move.to;
          if (hold.journey.turnedTo.value === move.to) {
            endTrayKeyboardJourney(hold);
            mockCalls.push(() =>
              hold.onSettled(hold.offset.value, hold.contentOffset.value),
            );
          }
        }
        gate.keyboardProgress.value = shown;
      }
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

describe.each([
  ["iOS", false],
  ["Android", true],
])("fullscreen boundary on the keyboard's own animation on %s", (_platform, android) => {
  it("goes in and out on one curve, trip after trip", () => {
    const tray = createTray(android);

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
    const tray = createTray(android);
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

  it("turns around twice", () => {
    const tray = createTray(android);
    tray.go(false);
    play(tray, 9);
    tray.go(true);
    play(tray, 6);
    const before = tray.look();
    tray.go(false);
    expect(tray.look().top).toBeCloseTo(before.top, 2);
    play(tray, 90);
    expectSettled(tray, false);
    tray.go(true);
    play(tray, 60);
    expectSettled(tray, true);
  });

  it("still gets to the sheet when no keyboard comes", () => {
    const tray = createTray(android);
    tray.go(false, false);
    const tops = play(tray, 90).map(({ top }) => top);
    expect(worstWay(tops)).toBeLessThan(0.01);
    expect(tray.native).toEqual({ up: 0, down: 0, contentUp: 0, contentDown: 0 });
    expectSettled(tray, false);
  });

  it("takes a page that types up and down with the keyboard", () => {
    const tray = createTray(android, "page");

    [true, false, true, false].forEach((toFullScreen) => {
      const before = tray.look();
      tray.go(toFullScreen);
      expect(tray.look().top).toBeCloseTo(before.top, 2);
      const frames = [before, ...play(tray, 60)];

      expect(worstWay(frames.map(({ top }) => top))).toBeLessThan(0.3);
      // the page and its footer cover the same share of their way on every frame
      frames.forEach(({ top, content, shown }) => {
        expect(top).toBeCloseTo(SHEET_TOP * (1 - shown), 0);
        expect(content - top).toBeCloseTo(SAFE_TOP * shown, 0);
      });
      expectSettled(tray, toFullScreen);
    });
  });

  it("turns a page that types around half way", () => {
    const tray = createTray(android, "page");
    tray.go(true);
    play(tray, 9);
    const before = tray.look();
    tray.go(false);
    expect(tray.look().top).toBeCloseTo(before.top, 2);
    play(tray, 60);
    expectSettled(tray, false);
  });

  it("goes between two that type on one native clock", () => {
    const tray = createTray(android, "both");
    const rest = (page: boolean) => (page ? 0 : SHEET_TOP - LIFT);

    [false, true, false, true].forEach((toFullScreen) => {
      const before = tray.look();
      expect(before.top).toBeCloseTo(rest(!toFullScreen), 2);
      tray.go(toFullScreen);
      expect(tray.look().top).toBeCloseTo(before.top, 2);
      expect(tray.look().content).toBeCloseTo(before.content, 2);
      const tops = [before, ...play(tray, 40)].map(({ top }) => top);
      const step = ((SHEET_TOP - LIFT) * FRAME) / GLIDE;

      expect(worstWay(tops)).toBeLessThan(0.01);
      // the mocked clock is linear, no frame moves further than one frame's share, the landing included
      tops.slice(1).forEach((top, index) => {
        expect(Math.abs(top - tops[index])).toBeLessThan(step * 1.01);
      });
      expect(tops.at(-1)).toBeCloseTo(rest(toFullScreen), 2);
    });
  });

  it("turns around between two that type", () => {
    const tray = createTray(android, "both");
    tray.go(false);
    play(tray, 10);
    const before = tray.look();
    tray.go(true);
    expect(tray.look().top).toBeCloseTo(before.top, 2);
    expect(tray.look().content).toBeCloseTo(before.content, 2);
    play(tray, 40);
    expect(tray.look().top).toBeCloseTo(0, 2);
  });
});
