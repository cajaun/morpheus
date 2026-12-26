// a step between a fullscreen page and a sheet that both type
import { afterEach, beforeEach, describe, expect, it, jest } from "@jest/globals";
import React from "react";
import { StyleSheet, View } from "react-native";
import TestRenderer, { act } from "react-test-renderer";

const mockKeyboardVisible = { current: true };
const mockListeners: Record<string, (event: { height: number }) => void> = {};

jest.mock("react-native-reanimated", () => {
  const { View: Host } = jest.requireActual<typeof import("react-native")>(
    "react-native",
  );

  return {
    __esModule: true,
    default: { View: Host },
    useAnimatedStyle: (updater: () => object) => updater(),
  };
});
jest.mock("react-native-keyboard-controller", () => {
  const { Animated } = jest.requireActual<typeof import("react-native")>(
    "react-native",
  );
  const height = new Animated.Value(0);
  const progress = new Animated.Value(0);

  return {
    keyboard: { height, progress },
    useKeyboardAnimation: () => ({ height, progress }),
    KeyboardController: { isVisible: () => mockKeyboardVisible.current },
    KeyboardEvents: {
      addListener: (
        name: string,
        listener: (event: { height: number }) => void,
      ) => {
        mockListeners[name] = listener;
        return { remove: () => {} };
      },
    },
  };
});
jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 47, bottom: 34, left: 0, right: 0 }),
}));

/* eslint-disable import/first */
import { Animated } from "react-native";
import * as KeyboardMock from "react-native-keyboard-controller";
import { SCREEN_HEIGHT } from "../../constants";
import {
  NO_KEYBOARD_BOUNDARY,
  NO_KEYBOARD_BOUNDARY_FULL_SCREEN,
  TrayFullScreenKeyboardContext,
  TrayKeyboardBoundaryContext,
  TrayKeyboardStickyContext,
  TrayShellTransitionContext,
  type TrayShellTransitionValue,
} from "../contexts";
import {
  TrayKeyboardFitFooterBacking,
  TrayKeyboardFitSheet,
  TrayKeyboardSheetContext,
} from "../keyboard-fit";
import {
  type TrayKeyboardStepHold,
  TrayKeyboardStepHoldContext,
} from "../keyboard-step-hold";
import {
  TrayFooterKeyboardRegion,
  TrayKeyboardStickyRegion,
} from "../keyboard-sticky-region";
/* eslint-enable import/first */

const { keyboard } = KeyboardMock as unknown as {
  keyboard: Record<"height" | "progress", { setValue: (v: number) => void }>;
};
const KEYBOARD = 336;
const LIFT = KEYBOARD - 2;
const HOLD = {
  up: new Animated.Value(0),
  down: new Animated.Value(0),
  contentUp: new Animated.Value(0),
  contentDown: new Animated.Value(0),
  compensation: { value: 0 },
  moving: false,
  clipGlideRef: {
    current: null as { value: Animated.Value; to: number } | null,
  },
  layout: {
    offset: { value: 0 },
    compensation: { value: 0 },
    frameTop: { value: -1 },
    journey: { holdsFrame: { value: 0 } },
    glide: {
      generation: { value: 0 },
      shift: { value: 0 },
      shiftGeneration: { value: 0 },
    },
  },
};

type Mode = "page" | "sheet";

let reportSheetHeight: (height: number) => void = () => {};
const Sheet = () => {
  reportSheetHeight = React.useContext(
    TrayKeyboardSheetContext,
  )!.reportSheetHeight;
  return <View testID="sheet" />;
};

const createTray = (first: Mode) => {
  let mode = first;
  let generation = 0;
  let progress = 1;
  let moving = false;
  let switches = 0;
  let renderer: TestRenderer.ReactTestRenderer | undefined;

  const render = () => {
    const page = mode === "page";
    const boundary = moving
      ? {
          carries: !page,
          stays: true,
          moving: true,
          sheetHeight: null,
          fromFullScreen: !page,
          toFullScreen: page,
        }
      : page
        ? NO_KEYBOARD_BOUNDARY_FULL_SCREEN
        : NO_KEYBOARD_BOUNDARY;
    const clock = {
      generation: moving ? generation : 0,
      fullScreenChanged: moving,
      morphProgress: { value: progress },
      startedGeneration: { value: generation },
      layoutStartedGeneration: { value: generation },
      completedGeneration: { value: moving ? generation - 1 : generation },
    };
    const element = (
      <TrayShellTransitionContext.Provider
        value={
          { trayTransitionStart: clock } as unknown as TrayShellTransitionValue
        }
      >
        <TrayKeyboardBoundaryContext.Provider value={boundary}>
          <TrayKeyboardStickyContext.Provider value={!page}>
            <TrayFullScreenKeyboardContext.Provider value={page}>
              <TrayKeyboardStepHoldContext.Provider
                value={HOLD as unknown as TrayKeyboardStepHold}
              >
                <TrayKeyboardStickyRegion capable enabled={!page && !moving}>
                  <TrayKeyboardFitSheet>
                    <Sheet />
                    <TrayKeyboardFitFooterBacking>
                      <TrayFooterKeyboardRegion>
                        <View testID="backing" />
                      </TrayFooterKeyboardRegion>
                    </TrayKeyboardFitFooterBacking>
                  </TrayKeyboardFitSheet>
                  <TrayFooterKeyboardRegion>
                    <View testID="footer" />
                  </TrayFooterKeyboardRegion>
                </TrayKeyboardStickyRegion>
              </TrayKeyboardStepHoldContext.Provider>
            </TrayFullScreenKeyboardContext.Provider>
          </TrayKeyboardStickyContext.Provider>
        </TrayKeyboardBoundaryContext.Provider>
      </TrayShellTransitionContext.Provider>
    );

    act(() => {
      if (renderer) renderer.update(element);
      else renderer = TestRenderer.create(element);
    });
  };

  // where the clip around the sheet cuts it
  const clipOf = () => {
    const [clip] = renderer!.root.findAll(
      ({ type, props }) =>
        typeof type === "string" &&
        StyleSheet.flatten(props.style)?.overflow === "hidden",
    );

    return offsetFrom(clip!);
  };

  const offsetFrom = (start: TestRenderer.ReactTestInstance) => {
    let node: TestRenderer.ReactTestInstance | null = start;
    let offset = 0;

    for (; node; node = node.parent) {
      const transform = (
        typeof node.type === "string"
          ? StyleSheet.flatten(node.props.style)?.transform
          : undefined
      ) as { translateY?: number }[] | undefined;
      offset += transform?.[0]?.translateY ?? 0;
    }

    return offset;
  };

  // everything the views around it move it by
  const offsetOf = (testID: string) =>
    offsetFrom(
      renderer!.root.find(
        ({ type, props }) =>
          typeof type === "string" && props.testID === testID,
      ),
    );

  // the animated values each view hangs on
  const valuesOf = () =>
    renderer!.root
      .findAllByType(Animated.View)
      .map(
        ({ props }) =>
          (
            StyleSheet.flatten(props.style)?.transform as
              | { translateY?: unknown }[]
              | undefined
          )?.[0]?.translateY,
      );

  render();

  return {
    clipOf,
    valuesOf,
    switches: () => switches,
    look: () => ({
      sheet: offsetOf("sheet"),
      backing: offsetOf("backing"),
      footer: offsetOf("footer"),
    }),
    go: (next: Mode, from = 0) => {
      mode = next;
      generation += 1;
      progress = from;
      moving = true;
      const writes = jest.spyOn(Animated.Value.prototype, "setValue");
      render();
      switches = writes.mock.calls.length;
      writes.mockRestore();
      // without the native driver a view above the one that writes only hears of it as it renders again
      render();
    },
    at: (value: number) => {
      progress = value;
      render();
    },
    land: () => {
      progress = 1;
      moving = false;
      render();
    },
    // the styles read the keyboard as they render
    redraw: render,
  };
};

const raise = (progress: number) => {
  act(() => {
    keyboard.height.setValue(-KEYBOARD * progress);
    keyboard.progress.setValue(progress);
  });
};

describe("a fullscreen boundary with the keyboard up at both ends", () => {
  const start = (first: Mode) => {
    const tray = createTray(first);
    act(() => mockListeners.keyboardWillShow!({ height: KEYBOARD }));
    raise(1);
    tray.redraw();
    return tray;
  };

  beforeEach(() => raise(0));

  it("brings the sheet up on the shell's clock and leaves the footer where it is", () => {
    const tray = start("page");
    expect(tray.look().sheet).toBeCloseTo(0);
    expect(tray.look().footer).toBeCloseTo(-LIFT);

    tray.go("sheet");
    [0, 0.2, 0.5, 0.9].forEach((progress) => {
      tray.at(progress);
      expect(tray.look().sheet).toBeCloseTo(-LIFT * progress);
      expect(tray.look().footer).toBeCloseTo(-LIFT);
      expect(tray.look().backing).toBeCloseTo(-LIFT);
    });
    tray.land();
    expect(tray.look().sheet).toBeCloseTo(-LIFT);
    expect(tray.look().footer).toBeCloseTo(-LIFT);
  });

  it("goes back the same way, trip after trip", () => {
    const tray = start("page");

    for (let trip = 0; trip < 3; trip += 1) {
      tray.go("sheet");
      expect(tray.look().sheet).toBeCloseTo(0);
      tray.land();
      tray.go("page");
      [0, 0.4, 0.8].forEach((progress) => {
        tray.at(progress);
        expect(tray.look().sheet).toBeCloseTo(-LIFT * (1 - progress));
        expect(tray.look().footer).toBeCloseTo(-LIFT);
      });
      tray.land();
      expect(tray.look().sheet).toBeCloseTo(0);
    }
  });

  it("turns around half way without a jump", () => {
    const tray = start("page");
    tray.go("sheet");
    tray.at(0.6);
    const before = tray.look().sheet;
    // a boundary turned around starts from the mirrored progress
    tray.go("page", 0.4);
    expect(tray.look().sheet).toBeCloseTo(before);
    tray.land();
    expect(tray.look().sheet).toBeCloseTo(0);
  });

  it("follows the keyboard down from the sheet afterwards", () => {
    const tray = start("page");
    tray.go("sheet");
    tray.land();
    [0.7, 0.3, 0].forEach((progress) => {
      raise(progress);
      tray.redraw();
      expect(tray.look().sheet).toBeCloseTo(-LIFT * progress);
    });
  });

  it("keeps the shell and its clip on one native clock", () => {
    const tray = start("page");
    const { layout } = HOLD;
    HOLD.moving = true;
    tray.go("sheet");
    expect(layout.glide.shift.value).toBeCloseTo(LIFT);
    layout.frameTop.value = 0;
    layout.offset.value = 100;

    [0, 0.3, 0.8, 1].forEach((share) => {
      act(() => {
        HOLD.up.setValue(100 * share);
        HOLD.clipGlideRef.current!.value.setValue(LIFT * share);
      });
      // the shell's own clock may be a frame off
      tray.at(Math.min(0.9, share * 0.7));
      expect(tray.look().sheet).toBeCloseTo(100 * share);
      expect(tray.look().footer).toBeCloseTo(-LIFT);
      expect(tray.look().backing).toBeCloseTo(-LIFT);
      expect(tray.clipOf()).toBeCloseTo(-LIFT * share);
    });

    layout.frameTop.value = -1;
    layout.offset.value = 0;
    HOLD.up.setValue(0);
    HOLD.moving = false;
    tray.land();
    expect(tray.look().sheet).toBeCloseTo(-LIFT);
  });

  describe("with a sheet that reaches behind the keyboard", () => {
    const ROOM = 24;
    const goTall = (first: Mode) => {
      const tray = start(first);
      mockKeyboardVisible.current = false;
      act(() => reportSheetHeight(SCREEN_HEIGHT - 8 - 68 - ROOM));
      mockKeyboardVisible.current = true;
      tray.redraw();
      HOLD.moving = true;
      HOLD.clipGlideRef.current!.value.setValue(
        HOLD.clipGlideRef.current!.to,
      );
      tray.redraw();
      return tray;
    };

    afterEach(() => {
      HOLD.moving = false;
      mockKeyboardVisible.current = true;
    });

    it("opens the bottom edge from where the keyboard held it", () => {
      const tray = goTall("sheet");
      expect(tray.clipOf()).toBeCloseTo(-LIFT);
      expect(tray.look().sheet).toBeCloseTo(-ROOM);

      tray.go("page");
      expect(tray.switches()).toBe(1);
      expect(tray.clipOf()).toBeCloseTo(-LIFT);
      expect(tray.look().sheet).toBeCloseTo(-ROOM);

      const { to, value } = HOLD.clipGlideRef.current!;
      [0.3, 0.8, 1].forEach((share) => {
        act(() => value.setValue(to * share));
        tray.redraw();
        expect(tray.clipOf()).toBeCloseTo(-LIFT * (1 - share));
      });
      tray.land();
      expect(tray.clipOf()).toBeCloseTo(0);
    });

    it("brings the bottom edge back up from the screen's", () => {
      const tray = goTall("sheet");
      tray.go("page");
      HOLD.clipGlideRef.current!.value.setValue(
        HOLD.clipGlideRef.current!.to,
      );
      tray.land();

      tray.go("sheet");
      expect(tray.clipOf()).toBeCloseTo(0);
      expect(tray.look().sheet).toBeCloseTo(0);

      const { to, value } = HOLD.clipGlideRef.current!;
      const from = (value as unknown as { __getValue: () => number }).__getValue();
      [0.3, 1].forEach((share) => {
        act(() => value.setValue(from + (to - from) * share));
        tray.redraw();
        expect(tray.clipOf()).toBeCloseTo(-LIFT * share);
      });
    });
  });

  it("switches the sheet, the footer and what is taken back in one write", () => {
    // ios may draw a frame between two
    const tray = start("page");
    tray.go("sheet");
    expect(tray.switches()).toBe(1);
    tray.land();
    tray.go("page");
    expect(tray.switches()).toBe(1);
  });

  it("keeps every view on the values it has, a view that gets new ones stands still until they reach native", () => {
    const tray = start("page");
    const values = tray.valuesOf();
    expect(values.length).toBeGreaterThan(0);

    (["sheet", "page"] as const).forEach((next) => {
      tray.go(next);
      tray.valuesOf().forEach((value, index) => {
        expect(value === values[index]).toBe(true);
      });
      tray.land();
      tray.valuesOf().forEach((value, index) => {
        expect(value === values[index]).toBe(true);
      });
    });
  });
});
