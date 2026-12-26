import { KEYBOARD_GAP, KEYBOARD_HEIGHT, SHEET_MARGIN } from "../metrics";
import type { SkeletonStep } from "../types";

export type Point = { x: number; y: number };

export type Track = {
  count: number;
  shown: number[];
  screen: number[];
  footer: number[];
  split: number[];
  keyboard: number[];
  numbers: boolean[];
  bottom: number[];
  footerLift: number[];
  scrolls: boolean[];
  tapsInfo: boolean[];
  over: ("footer" | "body" | null)[];
};

export type Measured = {
  heights: number[];
  taps: (Point | null)[];
  overHeights: number[];
  overTaps: (Point | null)[];
};

export const createTrack = (steps: readonly SkeletonStep[]): Track => {
  const flag = (test: (step: SkeletonStep) => unknown) =>
    steps.map((step) => (test(step) ? 1 : 0));

  return {
    count: steps.length,
    shown: steps.reduce<number[]>(
      (shown, step, index) => [
        ...shown,
        step.holds ? (shown[index - 1] ?? 0) : index,
      ],
      [],
    ),
    screen: flag((step) => step.screen),
    footer: flag((step) => step.footer),
    split: flag((step) => step.split),
    keyboard: flag((step) => step.keyboard),
    numbers: steps.map((step) => step.keyboard === "numbers"),
    bottom: steps.map(({ keyboard, screen }) =>
      screen ? 0 : keyboard ? KEYBOARD_HEIGHT + KEYBOARD_GAP : SHEET_MARGIN,
    ),
    footerLift: steps.map(({ keyboard, screen }) =>
      screen && keyboard ? KEYBOARD_HEIGHT : 0,
    ),
    scrolls: steps.map((step) => step.scrolls === true),
    tapsInfo: steps.map((step) => step.tapsInfo === true),
    over: steps.map((step) =>
      step.over ? (step.over.footer ? "footer" : "body") : null,
    ),
  };
};

export const awayAt = (position: number, count: number) => {
  "worklet";

  return Math.max(0, 1 - position, position - count);
};

export const between = (
  position: number,
  count: number,
  valueOf: (index: number) => number,
) => {
  "worklet";
  const stop = Math.floor(position);
  const step = (at: number) => Math.max(0, Math.min(count - 1, at - 1));
  const from = valueOf(step(stop));

  return from + (valueOf(step(stop + 1)) - from) * (position - stop);
};
