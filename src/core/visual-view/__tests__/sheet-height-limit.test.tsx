// a tray stops at its height limit, and two steps at the limit still run their transition
import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import React from "react";
import TestRenderer, { act } from "react-test-renderer";

let mockHeight = 0;

jest.mock("react-native-reanimated", () =>
  jest.requireActual<object>("react-native-reanimated/mock"),
);
jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 47, bottom: 34, left: 0, right: 0 }),
}));
jest.mock("react-native-keyboard-controller", () => ({}));
jest.mock("../../measure-node", () => ({
  measureTrayNode: (
    _node: unknown,
    callback: (x: number, y: number, width: number, height: number) => void,
  ) => callback(0, 0, 374, mockHeight),
}));

/* eslint-disable import/first */
import { SCREEN_HEIGHT } from "../../constants";
import { resolveMaxSheetHeight } from "../../max-sheet-height";
import {
  TrayStepFooterMetricsContext,
  type TrayStepFooterMetrics,
} from "../../step-footer/contexts";
import { TrayContentCommitTargetContext } from "../../tray-content-commit";
import { TrayKeyboardSheetContext } from "../keyboard-fit";
import { useSheetContentMeasurement } from "../use-sheet-content-measurement";
/* eslint-enable import/first */

const LIMIT = resolveMaxSheetHeight(47);

const setup = (fullScreen = false) => {
  const reported: number[] = [];
  const keyboard = { covers: false };
  const sheet = {
    reportSheetHeight: () => {},
    holdsHeight: () => keyboard.covers,
    remeasureRef: { current: null as (() => void) | null },
  };
  const result: {
    current?: ReturnType<typeof useSheetContentMeasurement>;
  } = {};
  const commitWithoutResize = jest.fn();
  const metrics = {
    heightRef: { current: 100 },
    height: { value: 100 },
    remeasureContentRef: { current: null },
  } as unknown as TrayStepFooterMetrics;
  const target = {
    committedGeneration: { value: 0 },
    shellGenerationRef: { current: 0 },
    commitWithoutResizeRef: { current: commitWithoutResize },
  };
  const Probe = () => {
    result.current = useSheetContentMeasurement({
      handleContentLayout: (event) => {
        reported.push(event.nativeEvent.layout.height);
      },
      renderedContent: null,
      renderedFullScreen: fullScreen,
      renderSnapshotStore: undefined,
    });
    return null;
  };

  act(() => {
    TestRenderer.create(
      <TrayContentCommitTargetContext.Provider value={target as never}>
        <TrayStepFooterMetricsContext.Provider value={metrics}>
          <TrayKeyboardSheetContext.Provider value={sheet}>
            <Probe />
          </TrayKeyboardSheetContext.Provider>
        </TrayStepFooterMetricsContext.Provider>
      </TrayContentCommitTargetContext.Provider>,
    );
  });

  const layout = (height: number) =>
    act(() => {
      mockHeight = height;
      result.current!.handleMeasuredContentLayout({
        nativeEvent: { layout: { x: 0, y: 0, width: 374, height } },
      } as never);
    });
  const commit = (height: number, footer: number, generation: number) =>
    act(() => {
      mockHeight = height;
      metrics.heightRef.current = footer;
      result.current!.measureCommittedContent(generation);
    });

  return { result, layout, commit, commitWithoutResize, reported, keyboard, sheet };
};

describe("sheet height limit", () => {
  beforeEach(() => {
    mockHeight = 0;
  });

  it("stops 45pt below the safe area", () => {
    expect(SCREEN_HEIGHT - 8 - LIMIT).toBe(47 + 45);
  });

  it("bounds content only once it passes the limit", () => {
    const { result, layout } = setup();

    layout(300);
    expect(result.current!.measuredContentStyle).toBeUndefined();

    layout(5000);
    expect(result.current!.measuredContentStyle).toEqual({
      maxHeight: LIMIT - 100,
    });
  });

  it("never bounds a fullscreen step", () => {
    const { result, layout } = setup(true);

    layout(5000);
    expect(result.current!.measuredContentStyle).toEqual({ flex: 1 });
  });

  it("starts the clock itself between two steps at the limit", () => {
    const { layout, commit, commitWithoutResize } = setup();

    layout(5000);
    layout(LIMIT - 100);
    // the next step has no footer, so its content is taller and the sheet is not
    commit(LIMIT, 0, 2);
    expect(commitWithoutResize).toHaveBeenCalledWith(2);
  });

  it("leaves a step that resizes the sheet to the layout transition", () => {
    const { layout, commit, commitWithoutResize } = setup();

    layout(300);
    commit(420, 100, 2);
    commit(300, 0, 3);
    expect(commitWithoutResize).not.toHaveBeenCalled();
  });

  it("keeps the sheet still while a search shortens it above the keyboard", () => {
    const { layout, reported, keyboard, sheet } = setup();

    layout(LIMIT - 100);
    keyboard.covers = true;
    layout(260);
    expect(reported).toEqual([LIMIT]);

    // fits its content again once the keyboard is gone
    keyboard.covers = false;
    act(() => sheet.remeasureRef.current!());
    expect(reported).toEqual([LIMIT, 360]);
  });

  it("still resizes for a new step while the keyboard is up", () => {
    const { layout, commit, reported, keyboard } = setup();

    layout(LIMIT - 100);
    keyboard.covers = true;
    commit(300, 100, 2);
    layout(300);
    expect(reported.at(-1)).toBe(400);

    // only the step's own layout is let through
    layout(200);
    expect(reported.at(-1)).toBe(400);
  });
});
