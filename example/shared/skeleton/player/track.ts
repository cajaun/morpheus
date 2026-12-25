import type { SkeletonStep } from "../types";

export type Point = { x: number; y: number };

// what the steps are, one entry per step and plain enough for the UI thread
export type Track = {
  count: number;
  // the step whose content is up, a step that holds shows an earlier one's
  shown: number[];
  screen: number[];
  footer: number[];
  split: number[];
  keyboard: number[];
  scrolls: boolean[];
  tapsInfo: boolean[];
  over: ("footer" | "body" | null)[];
};

// what laying the steps out tells, filled in as they report
export type Measured = {
  heights: number[];
  taps: (Point | null)[];
  overHeights: number[];
  overTaps: (Point | null)[];
};

export const createTrack = (steps: readonly SkeletonStep[]): Track => {
  const flag = (test: (step: SkeletonStep) => boolean | undefined) =>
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
    scrolls: steps.map((step) => step.scrolls === true),
    tapsInfo: steps.map((step) => step.tapsInfo === true),
    over: steps.map((step) =>
      step.over ? (step.over.footer ? "footer" : "body") : null,
    ),
  };
};

// a value between two steps, the closed tray at either end keeps its neighbour's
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
