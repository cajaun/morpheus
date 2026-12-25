// the sheet's top edge across a fullscreen boundary, replaying the recorded distances and keyboard timings
import { describe, expect, it, jest } from "@jest/globals";
import type { AnimationObject, SharedValue } from "react-native-reanimated";
import {
  HORIZONTAL_MARGIN,
  SCREEN_HEIGHT,
  TRAY_KEYBOARD_CURVE_DURATION,
  TRAY_KEYBOARD_GAP,
} from "../../constants";
import type { TrayKeyboardGate } from "../../transition/keyboard-gate";
import { trayKeyboardEasing } from "../keyboard-easing";
import {
  resolveTrayKeyboardCarryShare,
  withTrayKeyboardCarry,
} from "../with-tray-keyboard-carry";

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

// the recording's distances, the sheet's edge travels 174 points and the keyboard lifts it 306, whatever screen the tests run on
const KEYBOARD = 308;
const SHEET = SCREEN_HEIGHT - HORIZONTAL_MARGIN - 480;
const SAFE_AREA = 47;
const FRAME = 1000 / 60;
const RESIZE = SCREEN_HEIGHT - HORIZONTAL_MARGIN - SHEET;
const LIFT = KEYBOARD - TRAY_KEYBOARD_GAP;

const play = ({
  target,
  keyboardAt,
  signalLead = 0,
  from = 0,
  knownHeight = KEYBOARD,
  sheetHeight = SHEET,
}: {
  // 1 brings the keyboard up into a sheet, 0 puts it away into fullscreen
  target: 0 | 1;
  // when the keyboard starts, null when it never does
  keyboardAt: number | null;
  // how long before it moves the keyboard announces itself, no frame is drawn in between
  signalLead?: number;
  from?: number;
  knownHeight?: number;
  sheetHeight?: number;
}) => {
  const callback = jest.fn();
  const gate = {
    armedGeneration: shared(3),
    startedGeneration: shared(0),
    armedTarget: shared(target),
    keyboardProgress: shared(1 - target),
    keyboardHeight: shared(knownHeight),
    openedAt: shared(0),
  } as unknown as TrayKeyboardGate;
  const animation = withTrayKeyboardCarry(
    { callback } as unknown as number,
    3,
    sheetHeight,
    SAFE_AREA,
    gate,
  ) as unknown as AnimationObject<number>;

  animation.onStart(animation, from, 0, null as never);

  const progresses: number[] = [];
  const tops: number[] = [];
  let finished = false;

  for (let frame = 0; frame < 60 && !finished; frame += 1) {
    // a frame runs one interval before the time it shows at
    const now = frame * FRAME;
    const ranAt = now - FRAME;

    if (
      keyboardAt !== null &&
      ranAt >= keyboardAt - signalLead &&
      ranAt < keyboardAt
    ) {
      continue;
    }

    const seen = keyboardAt !== null && ranAt >= keyboardAt;

    if (seen) {
      gate.startedGeneration.value = 3;
      gate.openedAt!.value = keyboardAt - signalLead;
      gate.keyboardProgress.value = target;
      gate.keyboardHeight!.value = KEYBOARD;
    }

    finished = animation.onFrame(animation, now);
    progresses.push(animation.current as number);

    const shown = animation.current as number;
    const travelled =
      keyboardAt === null || !seen
        ? 0
        : trayKeyboardEasing(
            Math.min(1, (now - keyboardAt) / TRAY_KEYBOARD_CURVE_DURATION),
          );
    const up = target === 1 ? travelled : 1 - travelled;
    const small = target === 1 ? shown : 1 - shown;

    tops.push(RESIZE * small - LIFT * up);
  }

  return { progresses, tops, finished };
};

const turnsBack = (values: number[], direction: 1 | -1) =>
  values.reduce(
    (worst, value, index) =>
      index === 0
        ? worst
        : Math.max(worst, direction * (values[index - 1]! - value)),
    0,
  );

describe("a sheet riding the keyboard across a fullscreen boundary", () => {
  // focus and dismissal reach the keyboard one to three frames after the boundary starts
  const starts = [17, 25, 34, 50, 67];

  it("only ever goes down on its way out of fullscreen", () => {
    for (const keyboardAt of starts) {
      const { tops, finished } = play({ target: 1, keyboardAt });

      expect(finished).toBe(true);
      expect(turnsBack(tops, 1)).toBeLessThan(1);
      expect(Math.min(...tops)).toBeGreaterThanOrEqual(0);
    }
  });

  it("only ever goes up on its way back to fullscreen", () => {
    for (const keyboardAt of starts) {
      const { tops, finished } = play({ target: 0, keyboardAt });

      expect(finished).toBe(true);
      expect(turnsBack(tops, -1)).toBeLessThan(1);
      expect(Math.max(...tops)).toBeLessThanOrEqual(RESIZE - LIFT + 0.01);
    }
  });

  it("does not run ahead of a first keyboard that announces itself early", () => {
    // the recording this comes from sank 30 points too low and climbed back
    const { tops } = play({
      target: 1,
      keyboardAt: 67,
      signalLead: 40,
    });

    expect(Math.max(...tops)).toBeLessThanOrEqual(RESIZE - LIFT + 1);
    expect(turnsBack(tops, 1)).toBeLessThan(1);
  });

  it("holds its way with a keyboard it has never seen", () => {
    const { tops } = play({
      target: 1,
      keyboardAt: 34,
      knownHeight: 0,
    });

    expect(turnsBack(tops, 1)).toBeLessThan(1);
  });

  it("finishes when the keyboard never comes", () => {
    const { progresses, finished } = play({
      target: 1,
      keyboardAt: null,
    });

    expect(finished).toBe(true);
    expect(progresses.at(-1)).toBe(1);
  });

  it("carries on from the frame on screen when it turns around", () => {
    const { progresses } = play({
      target: 0,
      keyboardAt: 25,
      from: 0.4,
    });

    expect(progresses[0]).toBeCloseTo(0.4);
    expect(turnsBack(progresses, 1)).toBe(0);
  });

  it("gives the keyboard only the room a tall sheet has", () => {
    expect(
      resolveTrayKeyboardCarryShare(SHEET, KEYBOARD, SAFE_AREA),
    ).toBeCloseTo(LIFT / RESIZE);

    const tall = SCREEN_HEIGHT - HORIZONTAL_MARGIN - 92;
    expect(resolveTrayKeyboardCarryShare(tall, KEYBOARD, SAFE_AREA)).toBeCloseTo(
      24 / 92,
    );
  });
});
