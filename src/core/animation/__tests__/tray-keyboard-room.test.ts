// plays a step between a tall and a short sheet with the keyboard up, the frame as the layout animation gives it and native's part as it hears of it, and checks where the sheet's top edge is on screen
import { describe, expect, it, jest } from "@jest/globals";
import type { AnimationObject, SharedValue } from "react-native-reanimated";
import type { TrayKeyboardGate } from "../../transition/keyboard-gate";
import {
  HORIZONTAL_MARGIN,
  SCREEN_HEIGHT,
  TRAY_KEYBOARD_GAP,
  TRAY_KEYBOARD_TOP_GAP,
} from "../../constants";
import {
  resolveTrayKeyboardRoomBack,
  TRAY_KEYBOARD_MAX_TRAVEL,
} from "../tray-keyboard-room";
import { createTrayLayoutTransition } from "../tray-layout";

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
    withTiming: (target: number) => curve(target),
    defineAnimation: (_start: unknown, factory: () => unknown) => factory(),
  };
});

const FRAME = 1000 / 60;
const KEYBOARD = 291;
const LIFT = KEYBOARD - TRAY_KEYBOARD_GAP;
const SAFE_TOP = 47;
const BOTTOM = SCREEN_HEIGHT - HORIZONTAL_MARGIN;
const TALL = BOTTOM - 92;
const SHORT = 330;
const shared = (value: number) => ({ value }) as SharedValue<number>;
const roomOf = (height: number) =>
  Math.min(
    TRAY_KEYBOARD_MAX_TRAVEL,
    BOTTOM - height - SAFE_TOP - TRAY_KEYBOARD_TOP_GAP,
  );
const heldAt = (room: number) => Math.max(0, LIFT - room);
const restingTop = (height: number) =>
  BOTTOM - height - LIFT + heldAt(roomOf(height));

// native hears of a step this many frames late
const createSheet = (first: number, late: number) => {
  let frame = { originY: BOTTOM - first, height: first };
  let animations: Record<string, AnimationObject<number>> = {};
  let finish: ((finished: boolean) => void) | undefined;
  let now = 1000;
  let waits = 0;
  const native = { room: roomOf(first), back: 0 };
  const landed = jest.fn();
  const skipped = jest.fn();
  const room = {
    generation: shared(0),
    from: shared(0),
    to: shared(0),
    room: shared(roomOf(first)),
    change: shared(0),
    safeAreaTop: shared(SAFE_TOP),
    onShifted: (next: number, _change: number, back: number) => {
      native.room = next;
      native.back = back;
    },
    onLanded: landed,
    onSkipped: skipped,
  };
  const gate = {
    armedGeneration: shared(0),
    startedGeneration: shared(0),
    armedTarget: shared(1),
    keyboardProgress: shared(1),
    keyboardHeight: shared(KEYBOARD),
    hold: {
      generation: shared(0),
      offset: shared(0),
      compensation: shared(0),
      contentOffset: shared(0),
      contentCompensation: shared(0),
      frameTop: shared(-1),
      reportsFrames: false,
      journey: { unfinished: shared(0), heading: shared(0) },
      onSettled: () => {},
      room,
    },
  };
  const clock = {
    transitionStartedAt: shared(0),
    transitionStartedGeneration: shared(0),
    transitionLayoutStartedGeneration: shared(0),
    transitionCompletedGeneration: shared(0),
    morphProgress: shared(1),
  };
  const hears = () => mockCalls.splice(0).forEach((call) => call());

  return {
    native,
    landed,
    skipped,
    gate,
    hears,
    top: () =>
      frame.originY -
      LIFT +
      heldAt(native.room) +
      native.back -
      resolveTrayKeyboardRoomBack(room, {
        morphProgress: clock.morphProgress,
        startedGeneration: clock.transitionStartedGeneration,
        completedGeneration: clock.transitionCompletedGeneration,
      }),
    step: (generation: number, height: number) => {
      const built = createTrayLayoutTransition({
        transitionGeneration: generation,
        ...clock,
        keyboardGate: gate as unknown as TrayKeyboardGate,
        keyboardStays: true,
      })({
        currentOriginY: frame.originY,
        currentHeight: frame.height,
        currentWidth: 374,
        targetOriginY: BOTTOM - height,
        targetHeight: height,
        targetWidth: 374,
      } as never) as unknown as {
        animations: typeof animations;
        callback: typeof finish;
      };
      animations = built.animations;
      finish = built.callback;
      waits = late;
      Object.entries(animations).forEach(([key, animation]) =>
        animation.onStart(
          animation,
          frame[key as keyof typeof frame],
          now,
          null,
        ),
      );
    },
    play: (frames: number, look: () => void) => {
      for (let count = 0; count < frames; count += 1) {
        now += FRAME;
        let done = Object.keys(animations).length > 0;
        const next = { ...frame };
        Object.entries(animations).forEach(([key, animation]) => {
          done = Boolean(animation.onFrame(animation, now)) && done;
          next[key as keyof typeof frame] = animation.current as number;
        });
        frame = next;
        if (done) {
          animations = {};
          finish?.(true);
        }
        if (waits-- <= 0) hears();
        look();
      }
    },
  };
};

describe("a step between a tall and a short sheet with the keyboard up", () => {
  it.each([
    ["the short one", TALL, SHORT, 0],
    ["the short one, native late", TALL, SHORT, 5],
    ["the tall one", SHORT, TALL, 0],
    ["the tall one, native late", SHORT, TALL, 5],
  ])("takes the top edge straight to %s", (_name, first, second, late) => {
    const sheet = createSheet(first, late);
    const from = sheet.top();
    expect(from).toBeCloseTo(restingTop(first));
    sheet.step(1, second);
    expect(sheet.top()).toBeCloseTo(from);
    const to = restingTop(second);
    const direction = Math.sign(to - from);
    let last = from;
    sheet.play(40, () => {
      // never back, and never past where it is going
      expect((sheet.top() - last) * direction).toBeGreaterThan(-0.51);
      expect((to - sheet.top()) * direction).toBeGreaterThan(-0.51);
      last = sheet.top();
    });
    expect(Math.abs(sheet.top() - to)).toBeLessThanOrEqual(0.5);
    expect(sheet.landed).toHaveBeenCalledTimes(1);
  });

  it("moves nothing as native hears of it", () => {
    const sheet = createSheet(TALL, 100);
    sheet.step(1, SHORT);
    sheet.play(6, () => {});
    const before = sheet.top();
    sheet.hears();
    expect(sheet.native.room).not.toBe(roomOf(TALL));
    expect(Math.abs(sheet.top() - before)).toBeLessThanOrEqual(0.5);
  });

  it("turns around half way without a jump, trip after trip", () => {
    const sheet = createSheet(TALL, 2);
    for (let trip = 0; trip < 4; trip += 1) {
      sheet.step(trip * 2 + 1, SHORT);
      sheet.play(6, () => {});
      const before = sheet.top();
      sheet.step(trip * 2 + 2, TALL);
      expect(sheet.top()).toBeCloseTo(before);
      sheet.play(40, () => {});
      expect(Math.abs(sheet.top() - restingTop(TALL))).toBeLessThanOrEqual(0.5);
    }
  });

  it("leaves it to the keyboard when that is not up", () => {
    const sheet = createSheet(TALL, 0);
    sheet.gate.keyboardProgress.value = 0;
    sheet.step(1, SHORT);
    sheet.hears();
    expect(sheet.skipped).toHaveBeenCalledTimes(1);
    expect(sheet.native).toEqual({ room: roomOf(TALL), back: 0 });
  });
});
