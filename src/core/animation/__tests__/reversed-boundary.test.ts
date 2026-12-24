import { describe, expect, it, jest } from "@jest/globals";
import type { SharedValue } from "react-native-reanimated";
import { HORIZONTAL_MARGIN, SCREEN_HEIGHT } from "../../constants";
import {
  resolveBoundaryProgress,
  resolveBoundaryShellStyle,
} from "../frame-style-math";
import { holdBoundaryStart } from "../reversed-boundary";

jest.mock("react-native-reanimated", () => ({
  interpolate: (
    value: number,
    [inputStart, inputEnd]: [number, number],
    [outputStart, outputEnd]: [number, number],
  ) =>
    outputStart +
    ((value - inputStart) / (inputEnd - inputStart)) * (outputEnd - outputStart),
}));

const shared = <T,>(value: T) => ({ value }) as SharedValue<T>;
const SHEET_HEIGHT = 480;

const shellAt = (progress: number, sourceFullScreen: boolean) =>
  resolveBoundaryShellStyle({
    progress,
    sourceFullScreen,
    targetFullScreen: !sourceFullScreen,
    sourceHeight: sourceFullScreen ? SCREEN_HEIGHT : SHEET_HEIGHT,
    targetHeight: sourceFullScreen ? SHEET_HEIGHT : SCREEN_HEIGHT,
    bottomInset: 0,
  });

// the frame of boundary 6 before its clock starts
const heldProgress = (morphProgress: SharedValue<number>, completed: number) =>
  resolveBoundaryProgress(morphProgress.value, 6, 5, 5, completed, true);

describe("a fullscreen boundary turned around partway", () => {
  it.each([
    ["on its way up", false],
    ["on its way down", true],
  ])("holds the frame on screen, %s", (_name, sourceFullScreen) => {
    const onScreen = shellAt(0.63, sourceFullScreen);
    const morphProgress = shared(0.63);

    holdBoundaryStart(morphProgress, shared(4), 5);

    const held = shellAt(heldProgress(morphProgress, 4), !sourceFullScreen);

    expect(held.top).toBeCloseTo(onScreen.top);
    expect(held.left).toBeCloseTo(onScreen.left);
    expect(held.width).toBeCloseTo(onScreen.width);
    expect(held.height).toBeCloseTo(onScreen.height);
  });

  it("stays put when the boundary it turns around never started", () => {
    const morphProgress = shared(0);

    holdBoundaryStart(morphProgress, shared(4), 5);
    expect(shellAt(heldProgress(morphProgress, 4), true).top / (
      SCREEN_HEIGHT - HORIZONTAL_MARGIN - SHEET_HEIGHT
    )).toBeCloseTo(1, 2);
  });

  it("starts from the settled frame after a finished boundary", () => {
    const morphProgress = shared(1);

    holdBoundaryStart(morphProgress, shared(5), 5);
    expect(morphProgress.value).toBe(0);
    expect(heldProgress(morphProgress, 5)).toBe(0);
  });

  it("does not take the last boundary's end for its own start", () => {
    expect(heldProgress(shared(1), 5)).toBe(0);
  });
});
