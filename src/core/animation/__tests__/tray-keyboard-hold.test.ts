// plays a keyboard step frame by frame, the keyboard's part as iOS moves it and the frame as the layout animation gives it, and checks where the sheet's edges are on screen
import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import type { AnimationObject, SharedValue } from "react-native-reanimated";
import type { TrayKeyboardGate } from "../../transition/keyboard-gate";
import {
  createTrayLayoutFollowerTransition,
  createTrayLayoutTransition,
} from "../tray-layout";

const mockCalls: (() => void)[] = [];

jest.mock("react-native-worklets", () => ({
  scheduleOnRN: (callback: (...args: unknown[]) => void, ...args: unknown[]) =>
    mockCalls.push(() => callback(...args)),
}));
jest.mock("react-native-reanimated", () => {
  const curve = (target: number) => {
    let from = 0;
    let startedAt = 0;
    return {
      current: 0,
      onStart: (a: { current: number }, value: number, now: number) => {
        from = value;
        startedAt = now;
        a.current = value;
      },
      onFrame: (a: { current: number }, now: number) => {
        const t = Math.min(1, (now - startedAt) / 300);
        a.current = from + (target - from) * (1 - (1 - t) ** 4);
        return t >= 1;
      },
    };
  };
  const linear = {
    duration: () => linear,
    easing: () => linear,
    build: () => (v: Record<string, number>) => ({
      initialValues: { originY: v.currentOriginY, height: v.currentHeight },
      animations: {
        originY: curve(v.targetOriginY),
        height: curve(v.targetHeight),
      },
    }),
  };

  return {
    Easing: { bezier: () => ({ factory: () => (t: number) => t }) },
    LinearTransition: linear,
    defineAnimation: (_start: unknown, factory: () => unknown) => factory(),
  };
});

const FRAME = 1000 / 60;
const SCREEN = 866;
const LIFT = 306;
const shared = (value: number) => ({ value }) as SharedValue<number>;
const travel = (ms: number) =>
  ms <= 0 ? 0 : 1 - (1 + 0.02324 * ms) * Math.exp(-0.02324 * ms);

const createSheet = (height: number, keyboardUp: boolean) => {
  let frame = { originY: SCREEN - height, height };
  let anchorY = height;
  let animations: Record<string, AnimationObject<number>> = {};
  let anchor = null as AnimationObject<number> | null;
  let now = 1000;
  // what iOS shows, the keyboard may turn around on its way
  let shown = keyboardUp ? 1 : 0;
  let move = { from: shown, to: shown, at: 0 };
  // native offsets, up and down
  const native = { up: 0, down: 0 };
  // iOS plays the offset from where it was to its value at the keyboard's end, only that end still moves it afterwards
  const nativeEnd = () => (move.to === 1 ? native.up : native.down);
  let offsetFrom = 0;
  const nativeShown = () =>
    offsetFrom + (nativeEnd() - offsetFrom) * travel(now - move.at);
  const hold = {
    generation: shared(0),
    offset: shared(0),
    compensation: shared(0),
    contentOffset: shared(0),
    contentCompensation: shared(0),
    frameTop: shared(-1),
    contentTop: shared(0),
    heldGeneration: shared(0),
    onSettled: (offset: number) => {
      native.up = offset;
      native.down = offset;
    },
  };
  let keyboardWaits: number | null = null;
  let ready: { generation: number; offset?: number } | null = null;
  const gate = {
    armedGeneration: shared(0),
    startedGeneration: shared(0),
    armedTarget: shared(0),
    keyboardProgress: shared(shown),
    openedBy: shared(0),
    openedAt: shared(0),
    hold,
    onLayoutReady: (generation: number, offset?: number) => {
      ready = { generation, offset };
    },
  };
  const clock = {
    transitionStartedAt: shared(0),
    transitionStartedGeneration: shared(0),
    transitionLayoutStartedGeneration: shared(0),
    transitionCompletedGeneration: shared(0),
    morphProgress: shared(0),
  };

  const flushJs = () => mockCalls.splice(0).forEach((call) => call());
  const step = (
    generation: number,
    nextHeight: number,
    keyboard: boolean | null,
    comes = true,
  ) => {
    if (keyboard !== null) {
      gate.armedTarget.value = keyboard ? 1 : 0;
      gate.armedGeneration.value = generation;
      gate.openedBy.value = 0;
      hold.generation.value = generation;
    }

    const params = {
      transitionGeneration: generation,
      ...clock,
      keyboardGate: gate as unknown as TrayKeyboardGate,
    };
    const layout = (current: typeof frame, next: typeof frame) =>
      ({
        currentOriginX: 8,
        targetOriginX: 8,
        currentWidth: 374,
        targetWidth: 374,
        currentOriginY: current.originY,
        currentHeight: current.height,
        targetOriginY: next.originY,
        targetHeight: next.height,
      }) as never;
    const target = { originY: SCREEN - nextHeight, height: nextHeight };
    const follower = createTrayLayoutFollowerTransition(params)(
      layout({ originY: anchorY, height: 0 }, { originY: nextHeight, height: 0 }),
    );
    const sheet = createTrayLayoutTransition(params)(layout(frame, target));

    animations = sheet.animations as never;
    anchor = follower.animations.originY as never;
    const initial = sheet.initialValues as unknown as typeof frame;
    animations.originY.onStart(animations.originY, initial.originY, now, null as never);
    animations.height.onStart(animations.height, initial.height, now, null as never);
    const started = follower.animations.originY as unknown as AnimationObject<number>;
    started.onStart(started, anchorY, now, null as never);
    frame = {
      originY: animations.originY.current as number,
      height: animations.height.current as number,
    };
    anchorY = started.current as number;
    flushJs();

    if (ready && keyboard !== null) {
      const aimed = ready as { offset?: number };

      if (aimed.offset !== undefined) {
        native[keyboard ? "up" : "down"] = aimed.offset;
      }

      keyboardWaits = comes ? 2 : null;
    }

    ready = null;
  };
  const tick = () => {
    now += FRAME;

    if (keyboardWaits !== null && --keyboardWaits === 0) {
      keyboardWaits = null;
      offsetFrom = nativeShown();
      move = { from: shown, to: gate.armedTarget.value, at: now };
      gate.keyboardProgress.value = gate.armedTarget.value;
      gate.startedGeneration.value = gate.armedGeneration.value;
      gate.openedBy.value = 1;
    }

    shown = move.from + (move.to - move.from) * travel(now - move.at);

    const next = { ...frame };

    for (const key of ["originY", "height"] as const) {
      const animation = animations[key];
      if (animation) {
        const finished = animation.onFrame(animation, now);
        next[key] = animation.current as number;
        if (finished) delete animations[key];
      }
    }

    // Reanimated ends a layout animation without drawing its last frame
    if (Object.keys(animations).length > 0) {
      frame = next;
    }

    if (anchor) {
      if (anchor.onFrame(anchor, now)) {
        anchor = null;
      } else {
        anchorY = anchor.current as number;
      }
    }

    const seen = look();
    flushJs();
    return seen;
  };
  const look = () => {
    const offset = nativeShown() + hold.compensation.value;
    const edge = SCREEN - LIFT * shown;
    const top = frame.originY - LIFT * shown + offset;

    return {
      now,
      top,
      edge,
      // the clip draws the edge, so the sheet only has to reach it
      reach: top + frame.height - edge,
      footer: top + anchorY - offset - edge,
      shown,
      frame: { ...frame },
      offset,
    };
  };

  return { step, tick, look, hold, native, clock };
};

const play = (sheet: ReturnType<typeof createSheet>, frames: number) =>
  Array.from({ length: frames }, () => sheet.tick());
const worstWay = (tops: number[]) => {
  const direction = Math.sign(tops[tops.length - 1] - tops[0]);
  let furthest = tops[0] * direction;
  let worst = 0;
  tops.forEach((top) => {
    furthest = Math.max(furthest, top * direction);
    worst = Math.max(worst, furthest - top * direction);
  });
  return worst;
};
const settled = (sheet: ReturnType<typeof createSheet>, height: number) => {
  const end = sheet.look();
  expect(end.offset).toBeCloseTo(0, 3);
  expect(end.frame.originY).toBeCloseTo(SCREEN - height, 1);
  expect(end.frame.height).toBeCloseTo(height, 1);
  expect(end.footer).toBeCloseTo(0, 1);
};

describe("height on the keyboard's own animation", () => {
  beforeEach(() => {
    mockCalls.length = 0;
  });

  it.each([
    ["step to keyboard", 510, 301, true],
    ["review to share tracking", 497, 319, true],
    ["who's it for to review", 319, 497, false],
    ["back from the keyboard", 301, 510, false],
    ["a taller keyboard step", 250, 330, true],
    ["a shorter step after the keyboard", 330, 250, false],
  ])("%s never turns back and never comes loose", (_name, from, to, up) => {
    const sheet = createSheet(from, !up);
    const before = sheet.look();
    sheet.step(1, to, up);
    const frames = [before, ...play(sheet, 60)];

    expect(worstWay(frames.map(({ top }) => top))).toBeLessThan(0.01);
    frames.forEach(({ top, edge, shown, reach, footer }) => {
      // both edges on one curve, whatever that curve is
      const done = up ? shown : 1 - shown;
      expect(edge - top).toBeCloseTo(from + (to - from) * done, 3);
      expect(reach).toBeGreaterThan(-0.5);
      expect(Math.abs(footer)).toBeLessThan(0.5);
    });
    settled(sheet, to);
  });

  it("goes round the same steps again without drifting", () => {
    const sheet = createSheet(355, false);
    [
      [319, true],
      [497, false],
      [319, true],
      [355, false],
      [301, true],
    ].forEach(([height, up], index) => {
      sheet.step(index + 1, height as number, up as boolean);
      play(sheet, 45);
      settled(sheet, height as number);
    });
  });

  it("turns around half way without a jump", () => {
    const sheet = createSheet(510, false);
    sheet.step(1, 301, true);
    play(sheet, 8);
    const before = sheet.look();
    sheet.step(2, 510, false);
    expect(sheet.look().top).toBeCloseTo(before.top, 3);
    play(sheet, 60);
    settled(sheet, 510);
  });

  it("takes a second layout in the same step", () => {
    const sheet = createSheet(510, false);
    const before = sheet.look();
    sheet.step(1, 301, true);
    sheet.step(1, 330, true);
    expect(sheet.look().top).toBeCloseTo(before.top, 3);
    expect(worstWay(play(sheet, 60).map(({ top }) => top))).toBeLessThan(0.01);
    settled(sheet, 330);
  });

  it("hands over to a step the keyboard has no part in", () => {
    const sheet = createSheet(510, false);
    sheet.step(1, 301, true);
    play(sheet, 8);
    const before = sheet.look();
    sheet.step(2, 360, null);
    expect(sheet.look().top).toBeCloseTo(before.top, 3);
    play(sheet, 60);
    settled(sheet, 360);
  });

  it("resizes on its own curve when no keyboard comes", () => {
    const sheet = createSheet(510, false);
    sheet.step(1, 301, true, false);
    const tops = play(sheet, 60).map(({ top }) => top);
    expect(worstWay(tops)).toBeLessThan(0.01);
    settled(sheet, 301);
    expect(sheet.native).toEqual({ up: 0, down: 0 });
  });

  it("finishes the transition when it always did", () => {
    const sheet = createSheet(510, false);
    sheet.step(1, 301, true);
    const frames = play(sheet, 60);
    const start = sheet.clock.transitionStartedAt.value;
    expect(start).toBeGreaterThan(0);
    expect(sheet.clock.transitionCompletedGeneration.value).toBe(1);
    expect(sheet.clock.morphProgress.value).toBe(1);
    expect(frames).toHaveLength(60);
  });
});
