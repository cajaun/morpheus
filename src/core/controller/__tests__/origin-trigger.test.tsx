import React from "react";
import { act, create } from "react-test-renderer";
import { describe, expect, it, jest } from "@jest/globals";
import type { SharedValue } from "react-native-reanimated";
import { useTrayOpenCloseLifecycle } from "../use-tray-open-close-lifecycle";
import {
  measureTrayOriginTrigger,
  setTrayOriginTrigger,
} from "../../origin-trigger-registry";
import {
  NO_TRAY_ORIGIN_FRAME,
  resolveCollapsedOriginFrame,
  type TrayOriginFrame,
} from "../../animation/origin-frame";
import {
  EXPAND_FROM_TRIGGER_COLLAPSED_HEIGHT,
  EXPAND_FROM_TRIGGER_COLLAPSED_HORIZONTAL_MARGIN,
  SCREEN_HEIGHT,
  SCREEN_WIDTH,
} from "../../constants";

// worklets and timings run at once so the frame written for each phase is inspectable
jest.mock("react-native-reanimated", () => ({
  Easing: { bezier: () => ({}) },
  runOnUI: (worklet: (...args: any[]) => void) =>
    (...args: any[]) => worklet(...args),
  withSpring: (target: number, _config: object, callback?: (finished: boolean) => void) => {
    callback?.(true);
    return target;
  },
  withTiming: (target: number, _config: object, callback?: (finished: boolean) => void) => {
    callback?.(true);
    return target;
  },
}));

jest.mock("react-native-worklets", () => ({
  scheduleOnRN: (callback: (...args: any[]) => void, ...args: any[]) =>
    callback(...args),
}));

jest.mock("../../logger", () => ({
  isTrayDebugLoggingEnabled: jest.fn(() => false),
  log: jest.fn(),
  logWorklet: jest.fn(),
}));

const shared = <T,>(value: T) => ({ value }) as SharedValue<T>;

// a host node whose Fabric measureInWindow answers synchronously
const triggerNode = (frame: TrayOriginFrame) => ({
  frame,
  measureInWindow(
    callback: (x: number, y: number, width: number, height: number) => void,
  ) {
    callback(this.frame.x, this.frame.y, this.frame.width, this.frame.height);
  },
});

const renderTriggerTray = (rootTrayId: string) => {
  const originFrame = shared<TrayOriginFrame>(NO_TRAY_ORIGIN_FRAME);
  const makeParams = (visible: boolean) => ({
    visible,
    rootTrayId,
    trayId: `${rootTrayId}-step`,
    footer: "footer",
    renderState: {
      state: { renderedTrayId: `${rootTrayId}-step`, renderedFooter: "footer" },
      actions: { showLatestSnapshot: jest.fn(), clear: jest.fn() },
    },
    measurements: {
      shared: {
        resolvedContentHeight: shared(311),
        measuredFooterHeight: shared(90),
      },
      refs: {
        latestResolvedContentHeightRef: { current: 311 },
        latestMeasuredFooterHeightRef: { current: 90 },
      },
      state: { isReadyToOpen: false },
      actions: {
        beginOpenMeasurement: jest.fn(),
        enableLayout: jest.fn(),
        completePendingOpen: jest.fn(),
        prepareForClose: jest.fn(),
        reset: jest.fn(),
      },
    },
    originGeometryLeaseRef: { current: false },
    shared: {
      translateY: shared(0),
      contentHeight: shared(311),
      footerHeight: shared(90),
      active: shared(false),
      animationTravel: shared(0),
      closeGeneration: shared(0),
      surfaceOpacity: shared(0),
      originProgress: shared(1),
      originTargetContentHeight: shared(0),
      originFrame,
    },
    resolveClosedTranslateY: jest.fn(() => 401),
    transition: {
      open: "expandFromTrigger" as const,
      close: "collapseToTrigger" as const,
    },
  });
  let params = makeParams(true);
  const Probe = () => {
    useTrayOpenCloseLifecycle(params);
    return null;
  };
  let renderer!: ReturnType<typeof create>;

  act(() => {
    renderer = create(<Probe />);
  });

  return {
    originFrame,
    close: () => {
      params = makeParams(false);
      // an open tray rests at translate zero, so the close reverses the expansion
      params.shared.translateY = shared(0);
      params.shared.originFrame = originFrame;
      act(() => {
        renderer.update(<Probe />);
      });
    },
  };
};

describe("trigger origin registry", () => {
  it("measures the trigger the tray opens from", () => {
    const forget = setTrayOriginTrigger("measure", () =>
      triggerNode({ x: 12, y: 600, width: 200, height: 48 }),
    );

    expect(measureTrayOriginTrigger("measure")).toEqual({
      x: 12,
      y: 600,
      width: 200,
      height: 48,
    });
    forget();
    expect(measureTrayOriginTrigger("measure")).toBeNull();
  });

  it("has no frame for an unmounted or empty trigger", () => {
    const forgetUnmounted = setTrayOriginTrigger("gone", () => null);
    expect(measureTrayOriginTrigger("gone")).toBeNull();
    forgetUnmounted();

    const forgetEmpty = setTrayOriginTrigger("empty", () =>
      triggerNode({ x: 0, y: 0, width: 0, height: 0 }),
    );
    expect(measureTrayOriginTrigger("empty")).toBeNull();
    forgetEmpty();
    expect(measureTrayOriginTrigger(undefined)).toBeNull();
  });

  it("uses the last registered trigger and lets only the current one forget itself", () => {
    const forgetFirst = setTrayOriginTrigger("two", () =>
      triggerNode({ x: 1, y: 1, width: 10, height: 10 }),
    );
    const forgetSecond = setTrayOriginTrigger("two", () =>
      triggerNode({ x: 2, y: 2, width: 20, height: 20 }),
    );

    forgetFirst();
    expect(measureTrayOriginTrigger("two")?.width).toBe(20);
    forgetSecond();
    expect(measureTrayOriginTrigger("two")).toBeNull();
  });
});

describe("collapsed origin frame", () => {
  it("matches the fixed bottom frame when nothing was measured", () => {
    expect(resolveCollapsedOriginFrame(undefined, 36)).toEqual({
      left: EXPAND_FROM_TRIGGER_COLLAPSED_HORIZONTAL_MARGIN,
      top: SCREEN_HEIGHT - 36 - EXPAND_FROM_TRIGGER_COLLAPSED_HEIGHT,
      width: SCREEN_WIDTH - EXPAND_FROM_TRIGGER_COLLAPSED_HORIZONTAL_MARGIN * 2,
      height: EXPAND_FROM_TRIGGER_COLLAPSED_HEIGHT,
      radius: EXPAND_FROM_TRIGGER_COLLAPSED_HEIGHT / 2,
      measured: false,
    });
    expect(resolveCollapsedOriginFrame(NO_TRAY_ORIGIN_FRAME, 36).measured).toBe(
      false,
    );
  });

  it("is the measured trigger, rounded to a pill", () => {
    expect(
      resolveCollapsedOriginFrame({ x: 5, y: 400, width: 90, height: 40 }, 36),
    ).toEqual({
      left: 5,
      top: 400,
      width: 90,
      height: 40,
      radius: 20,
      measured: true,
    });
  });
});

describe("trigger origin lifecycle", () => {
  it("opens from the trigger where it is now", () => {
    const node = triggerNode({ x: 30, y: 700, width: 300, height: 50 });
    const forget = setTrayOriginTrigger("open-root", () => node);
    const { originFrame } = renderTriggerTray("open-root");

    expect(originFrame.value).toEqual({ x: 30, y: 700, width: 300, height: 50 });
    forget();
  });

  it("opens from the fixed bottom frame when no trigger is mounted", () => {
    const { originFrame } = renderTriggerTray("no-trigger-root");

    expect(originFrame.value).toEqual(NO_TRAY_ORIGIN_FRAME);
  });

  it("collapses onto a trigger that moved while the tray was open", () => {
    const node = triggerNode({ x: 30, y: 700, width: 300, height: 50 });
    const forget = setTrayOriginTrigger("moved-root", () => node);
    const tray = renderTriggerTray("moved-root");

    node.frame = { x: 30, y: 520, width: 300, height: 50 };
    tray.close();

    expect(tray.originFrame.value).toEqual({
      x: 30,
      y: 520,
      width: 300,
      height: 50,
    });
    forget();
  });

  it("keeps the frame it opened from when the trigger is gone at close", () => {
    const node = triggerNode({ x: 30, y: 700, width: 300, height: 50 });
    const forget = setTrayOriginTrigger("gone-root", () => node);
    const tray = renderTriggerTray("gone-root");

    forget();
    // a remeasure would have moved it, so a kept frame proves the gone trigger was skipped
    node.frame = { x: 0, y: 0, width: 10, height: 10 };
    tray.close();

    expect(tray.originFrame.value).toEqual({
      x: 30,
      y: 700,
      width: 300,
      height: 50,
    });
  });
});
