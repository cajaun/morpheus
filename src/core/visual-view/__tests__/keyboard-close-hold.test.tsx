// a full-height tray on an 844pt screen and a 294pt keyboard
import { afterEach, beforeEach, describe, expect, it, jest } from "@jest/globals";
import React, { useContext } from "react";
import { Animated, StyleSheet, Text } from "react-native";
import TestRenderer, { act } from "react-test-renderer";

const mockListeners: Record<string, ((event: { height: number }) => void)[]> =
  {};
const mockDismiss = jest.fn();

jest.mock("react-native-keyboard-controller", () => {
  const { Animated } =
    jest.requireActual<typeof import("react-native")>("react-native");
  const height = new Animated.Value(0);
  const progress = new Animated.Value(0);

  return {
    keyboard: { height, progress },
    useKeyboardAnimation: () => ({ height, progress }),
    KeyboardController: {
      isVisible: () => false,
      dismiss: (...args: unknown[]) => mockDismiss(...args),
    },
    KeyboardEvents: {
      addListener: (
        name: string,
        listener: (event: { height: number }) => void,
      ) => {
        (mockListeners[name] ??= []).push(listener);
        return {
          remove: () => {
            mockListeners[name] = mockListeners[name]!.filter(
              (item) => item !== listener,
            );
          },
        };
      },
    },
  };
});
jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 47, bottom: 34, left: 0, right: 0 }),
}));

/* eslint-disable import/first */
import * as KeyboardMock from "react-native-keyboard-controller";
import { SCREEN_HEIGHT } from "../../constants";
import {
  holdTrayOnKeyboard,
  isTrayHeldOnKeyboardClose,
} from "../../keyboard-close-hold";
import { resolveMaxSheetHeight } from "../../max-sheet-height";
import {
  TrayKeyboardBoundaryContext,
  TrayKeyboardStickyContext,
  type TrayKeyboardBoundary,
} from "../contexts";
import {
  TrayKeyboardFitSheet,
  TrayKeyboardOverlapContext,
  TrayKeyboardSheetContext,
} from "../keyboard-fit";
import { TrayKeyboardStickyRegion } from "../keyboard-sticky-region";
/* eslint-enable import/first */

const { keyboard } = KeyboardMock as unknown as {
  keyboard: Record<"height" | "progress", { setValue: (v: number) => void }>;
};
const KEYBOARD = 294;
const TALL = resolveMaxSheetHeight(47);

const emit = (name: string, height: number) =>
  act(() => (mockListeners[name] ?? []).forEach((item) => item({ height })));
const moveKeyboard = (progress: number) => {
  act(() => {
    keyboard.height.setValue(-KEYBOARD * progress);
    keyboard.progress.setValue(progress);
  });
};
const raiseKeyboard = () => {
  emit("keyboardWillShow", KEYBOARD);
  moveKeyboard(1);
  emit("keyboardDidShow", KEYBOARD);
};

let renderer: TestRenderer.ReactTestRenderer;
let overlap = 0;
let report: (height: number) => void;

const Probe = () => {
  overlap = useContext(TrayKeyboardOverlapContext);
  report = useContext(TrayKeyboardSheetContext)!.reportSheetHeight;
  return <Text>sheet</Text>;
};

const tree = ({
  enabled = true,
  visible = true,
  boundary = { carries: false,
    stays: false, moving: false, sheetHeight: null, fromFullScreen: false, toFullScreen: false },
}: {
  enabled?: boolean;
  visible?: boolean;
  boundary?: TrayKeyboardBoundary;
} = {}) => (
  <TrayKeyboardStickyContext.Provider value={true}>
    <TrayKeyboardBoundaryContext.Provider value={boundary}>
      <TrayKeyboardStickyRegion
        capable
        enabled={enabled}
        closeHoldId="tray"
        visible={visible}
      >
        <TrayKeyboardFitSheet>
          <Probe />
        </TrayKeyboardFitSheet>
      </TrayKeyboardStickyRegion>
    </TrayKeyboardBoundaryContext.Provider>
  </TrayKeyboardStickyContext.Provider>
);

// how far everything above the sheet moves it, all vertical offsets added up
const sheetOffset = () => {
  let offset = 0;
  let node: TestRenderer.ReactTestInstance | null = renderer.root.findByType(
    Text,
  );

  while (node) {
    if (typeof node.type === "string") {
      const transform = StyleSheet.flatten(node.props.style)?.transform as
        | { translateY?: number }[]
        | undefined;

      offset += transform?.[0]?.translateY ?? 0;
    }

    node = node.parent;
  }

  return offset;
};
const mount = (options?: Parameters<typeof tree>[0]) => {
  act(() => {
    renderer = TestRenderer.create(tree(options));
  });
};
const update = (options?: Parameters<typeof tree>[0]) => {
  act(() => renderer.update(tree(options)));
};

beforeEach(() => {
  // no native driver here, the value lands and the end callback runs at once
  jest.spyOn(Animated, "timing").mockImplementation((value, config) => ({
    start: (callback) => {
      (value as Animated.Value).setValue(config.toValue as number);
      callback?.({ finished: true });
    },
    stop: () => {},
    reset: () => {},
  }));
  mockDismiss.mockClear();
  moveKeyboard(0);
});
afterEach(() => {
  act(() => renderer.unmount());
  jest.restoreAllMocks();
});

describe("closing a tray the keyboard made shorter", () => {
  it("holds it where it is, then dismisses, and the leaving keyboard moves nothing", () => {
    mount();
    act(() => report(TALL));
    raiseKeyboard();

    const raised = sheetOffset();
    expect(raised).toBeCloseTo(-24);
    expect(isTrayHeldOnKeyboardClose("tray")).toBe(true);

    let rise: number | null = null;
    act(() => {
      rise = holdTrayOnKeyboard("tray");
    });

    expect(rise).toBeCloseTo(24);
    expect(mockDismiss).toHaveBeenCalledTimes(1);

    const heldOverlap = overlap;
    update({ visible: false });
    emit("keyboardWillHide", 0);

    for (const progress of [0.7, 0.3, 0]) {
      moveKeyboard(progress);
      expect(sheetOffset()).toBeCloseTo(raised);
    }

    emit("keyboardDidHide", 0);
    // the list keeps its room, so it does not scroll while the tray leaves
    expect(overlap).toBe(heldOverlap);
  });

  it("follows the keyboard again when it opens before the close is done", () => {
    mount();
    act(() => report(TALL));
    raiseKeyboard();
    act(() => void holdTrayOnKeyboard("tray"));
    update({ visible: false });
    emit("keyboardWillHide", 0);
    moveKeyboard(0);
    update({ visible: true });

    expect(sheetOffset()).toBeCloseTo(0);
    raiseKeyboard();
    expect(sheetOffset()).toBeCloseTo(-24);
  });

  it("leaves a tray that fits above the keyboard to ride it down", () => {
    mount();
    act(() => report(300));
    raiseKeyboard();

    expect(isTrayHeldOnKeyboardClose("tray")).toBe(false);
    expect(holdTrayOnKeyboard("tray")).toBeNull();
    expect(mockDismiss).not.toHaveBeenCalled();
  });

  it("holds nothing while the keyboard is still moving or down", () => {
    mount();
    act(() => report(TALL));
    expect(isTrayHeldOnKeyboardClose("tray")).toBe(false);

    emit("keyboardWillShow", KEYBOARD);
    expect(isTrayHeldOnKeyboardClose("tray")).toBe(false);

    emit("keyboardDidShow", KEYBOARD);
    expect(isTrayHeldOnKeyboardClose("tray")).toBe(true);

    emit("keyboardWillHide", 0);
    expect(isTrayHeldOnKeyboardClose("tray")).toBe(false);
  });

  it("forgets the tray when it unmounts", () => {
    mount();
    act(() => report(TALL));
    raiseKeyboard();
    act(() => renderer.update(<></>));

    expect(isTrayHeldOnKeyboardClose("tray")).toBe(false);
  });
});

describe("a sheet's keyboard step entered from fullscreen", () => {
  const carried = (moving: boolean, sheetHeight: number | null) => ({
    enabled: false,
    boundary: {
      carries: true,
    stays: false,
      moving,
      sheetHeight,
      fromFullScreen: moving,
      toFullScreen: false,
    },
  });

  it("rises with the keyboard and stays above it", () => {
    mount(carried(true, 360));
    expect(sheetOffset()).toBeCloseTo(0);

    raiseKeyboard();
    expect(sheetOffset()).toBeCloseTo(-(KEYBOARD - 2));

    // landed, the frame is gone and the step goes on
    update(carried(false, null));
    expect(sheetOffset()).toBeCloseTo(-(KEYBOARD - 2));
  });

  it("knows a tall sheet's height before it lands", () => {
    mount(carried(true, TALL));
    raiseKeyboard();

    expect(sheetOffset()).toBeCloseTo(-24);
    expect(SCREEN_HEIGHT).toBeGreaterThan(TALL);
  });

  it("stays put across a boundary the keyboard has no part in", () => {
    mount({
      enabled: false,
      boundary: { carries: false,
    stays: false, moving: true, sheetHeight: null, fromFullScreen: false, toFullScreen: false },
    });
    moveKeyboard(1);

    expect(Math.abs(sheetOffset())).toBeCloseTo(0);
  });
});
