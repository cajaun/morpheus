// the numbers of a reference recording
import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import React, { useContext } from "react";
import TestRenderer, { act } from "react-test-renderer";

const mockKeyboardVisible = { current: false };
const mockListeners: Record<string, (event: { height: number }) => void> = {};

jest.mock("react-native-keyboard-controller", () => {
  const { Animated } =
    jest.requireActual<typeof import("react-native")>("react-native");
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
import * as KeyboardMock from "react-native-keyboard-controller";
import { SCREEN_HEIGHT } from "../../constants";
import { resolveMaxSheetHeight } from "../../max-sheet-height";
import {
  TrayKeyboardFitRegion,
  TrayKeyboardHeldBackContext,
  TrayKeyboardOverlapContext,
  TrayKeyboardSheetContext,
} from "../keyboard-fit";
import { TrayKeyboardLeavingContext } from "../contexts";
import { TrayKeyboardRoomSwitchContext } from "../keyboard-room-switch";
import {
  type TrayKeyboardStepHold,
  TrayKeyboardStepHoldContext,
} from "../keyboard-step-hold";
/* eslint-enable import/first */

const { keyboard } = KeyboardMock as unknown as {
  keyboard: Record<"height" | "progress", { setValue: (v: number) => void }>;
};
const KEYBOARD = 294;

const setup = (sheetHeight: number, enabled = true) => {
  const seen: {
    heldBack?: { __getValue: () => number };
    report?: (height: number) => void;
    overlap?: number;
  } = {};
  const Probe = () => {
    seen.heldBack = useContext(TrayKeyboardHeldBackContext) as never;
    seen.report = useContext(TrayKeyboardSheetContext)!.reportSheetHeight;
    seen.overlap = useContext(TrayKeyboardOverlapContext);
    return null;
  };

  act(() => {
    TestRenderer.create(
      <TrayKeyboardFitRegion enabled={enabled}>
        <Probe />
      </TrayKeyboardFitRegion>,
    );
  });
  act(() => seen.report!(sheetHeight));

  // the region above lifts everything by the keyboard less the gap
  const topAt = (progress: number) => {
    keyboard.height.setValue(-KEYBOARD * progress);
    keyboard.progress.setValue(progress);

    const heldBack = seen.heldBack!.__getValue();
    const lift = (KEYBOARD - 2) * progress;

    return SCREEN_HEIGHT - 8 - sheetHeight - lift + heldBack;
  };

  return { seen, topAt };
};

describe("tall sheet with the keyboard", () => {
  beforeEach(() => {
    mockKeyboardVisible.current = false;
    keyboard.height.setValue(0);
    keyboard.progress.setValue(0);
  });

  it("glides its top edge from 92 to 68 with the keyboard", () => {
    const { topAt } = setup(resolveMaxSheetHeight(47));

    expect(topAt(0)).toBeCloseTo(92);
    expect(topAt(0.25)).toBeCloseTo(86);
    expect(topAt(0.5)).toBeCloseTo(80);
    expect(topAt(1)).toBeCloseTo(68);
  });

  it("moves a short sheet as a whole, as before", () => {
    const sheetHeight = 300;
    const { topAt } = setup(sheetHeight);

    for (const progress of [0, 0.5, 1]) {
      expect(topAt(progress)).toBeCloseTo(
        SCREEN_HEIGHT - 8 - sheetHeight - (KEYBOARD - 2) * progress,
      );
    }
  });

  it("never holds back a step that does not follow the keyboard", () => {
    const { seen } = setup(resolveMaxSheetHeight(47), false);
    keyboard.height.setValue(-KEYBOARD);
    keyboard.progress.setValue(1);

    expect(seen.heldBack!.__getValue()).toBe(0);
  });

  it("gives the list the room its covered end needs, only while the keyboard is up", () => {
    const { seen } = setup(resolveMaxSheetHeight(47));
    expect(seen.overlap).toBe(0);

    act(() => mockListeners.keyboardWillShow!({ height: KEYBOARD }));
    expect(seen.overlap).toBe(292 - 24);

    act(() => mockListeners.keyboardWillHide!({ height: 0 }));
    expect(seen.overlap).toBe(0);
  });

  it("moves nothing until the keyboard does when the next step puts it away", () => {
    const tall = resolveMaxSheetHeight(47);
    const short = 500;
    let report!: (height: number) => void;
    let heldBack!: { __getValue: () => number };
    const Probe = () => {
      heldBack = useContext(TrayKeyboardHeldBackContext) as never;
      report = useContext(TrayKeyboardSheetContext)!.reportSheetHeight;
      return null;
    };
    const tree = (leaving: boolean) => (
      <TrayKeyboardLeavingContext.Provider value={leaving}>
        <TrayKeyboardFitRegion enabled>
          <Probe />
        </TrayKeyboardFitRegion>
      </TrayKeyboardLeavingContext.Provider>
    );
    let renderer!: TestRenderer.ReactTestRenderer;

    act(() => {
      renderer = TestRenderer.create(tree(false));
    });
    act(() => report(tall));
    mockKeyboardVisible.current = true;

    // the sheet's height follows the keyboard on such a step
    const topAt = (progress: number) => {
      keyboard.height.setValue(-KEYBOARD * progress);
      keyboard.progress.setValue(progress);
      const height = short + (tall - short) * progress;

      return (
        SCREEN_HEIGHT -
        8 -
        height -
        (KEYBOARD - 2) * progress +
        heldBack.__getValue()
      );
    };

    expect(topAt(1)).toBeCloseTo(68);

    act(() => renderer.update(tree(true)));
    act(() => report(short));
    expect(topAt(1)).toBeCloseTo(68);

    // from there it only ever goes down
    const tops = [1, 0.9, 0.7, 0.5, 0.3, 0.1, 0].map(topAt);
    expect([...tops].sort((a, b) => a - b)).toEqual(tops);
    expect(tops.at(-1)).toBeCloseTo(SCREEN_HEIGHT - 8 - short);

    // the next keyboard finds the new step's own room
    mockKeyboardVisible.current = false;
    act(() => mockListeners.keyboardDidHide!({ height: 0 }));
    keyboard.height.setValue(-KEYBOARD);
    keyboard.progress.setValue(1);
    expect(heldBack.__getValue()).toBeCloseTo(
      Math.max(0, KEYBOARD - 2 - (SCREEN_HEIGHT - 8 - short - 68)),
    );
  });

  it("gives a field tapped right after the last keyboard left the room of its own step", () => {
    const tall = resolveMaxSheetHeight(47);
    let report!: (height: number) => void;
    let heldBack!: { __getValue: () => number };
    const Probe = () => {
      heldBack = useContext(TrayKeyboardHeldBackContext) as never;
      report = useContext(TrayKeyboardSheetContext)!.reportSheetHeight;
      return null;
    };
    const tree = (leaving: boolean) => (
      <TrayKeyboardLeavingContext.Provider value={leaving}>
        <TrayKeyboardFitRegion enabled>
          <Probe />
        </TrayKeyboardFitRegion>
      </TrayKeyboardLeavingContext.Provider>
    );
    const move = (progress: number) => {
      keyboard.height.setValue(-KEYBOARD * progress);
      keyboard.progress.setValue(progress);
    };
    let renderer!: TestRenderer.ReactTestRenderer;

    act(() => {
      renderer = TestRenderer.create(tree(false));
    });
    act(() => report(330));
    mockKeyboardVisible.current = true;
    act(() => mockListeners.keyboardWillShow!({ height: KEYBOARD }));
    move(1);

    // a list comes in and puts the keyboard away
    act(() => renderer.update(tree(true)));
    act(() => report(tall));
    expect(heldBack.__getValue()).toBe(0);
    move(0);
    act(() => mockListeners.keyboardWillHide!({ height: 0 }));

    // its search is tapped before the keyboard is reported gone
    act(() => renderer.update(tree(false)));
    act(() => mockListeners.keyboardWillShow!({ height: KEYBOARD }));
    move(1);

    expect(
      SCREEN_HEIGHT - 8 - tall - (KEYBOARD - 2) + heldBack.__getValue(),
    ).toBeCloseTo(68);
  });

  describe("on a step that keeps the keyboard up", () => {
    const tall = resolveMaxSheetHeight(47);
    const short = 330;
    const start = () => {
      const hold = {
        layout: {
          room: {
            room: { value: 0 },
            change: { value: 0 },
            safeAreaTop: { value: 0 },
          },
        },
        roomStepRef: { current: 0 },
        roomHandlersRef: { current: null },
      } as unknown as TrayKeyboardStepHold;
      const seen: { report?: (height: number) => void; offset?: () => number } =
        {};
      const Probe = () => {
        const heldBack = useContext(TrayKeyboardHeldBackContext) as never as {
          __getValue: () => number;
        };
        const back = useContext(TrayKeyboardRoomSwitchContext)!
          .back as never as { __getValue: () => number };
        seen.offset = () => heldBack.__getValue() + back.__getValue();
        seen.report = useContext(TrayKeyboardSheetContext)!.reportSheetHeight;
        return null;
      };

      act(() => {
        TestRenderer.create(
          <TrayKeyboardStepHoldContext.Provider value={hold}>
            <TrayKeyboardFitRegion enabled>
              <Probe />
            </TrayKeyboardFitRegion>
          </TrayKeyboardStepHoldContext.Provider>,
        );
      });
      act(() => seen.report!(tall));
      mockKeyboardVisible.current = true;
      act(() => mockListeners.keyboardWillShow!({ height: KEYBOARD }));
      keyboard.height.setValue(-KEYBOARD);
      keyboard.progress.setValue(1);

      return { hold, seen };
    };

    it("waits for the sheet's own layout, whose room moves nothing", () => {
      const { hold, seen } = start();
      expect(seen.offset!()).toBeCloseTo(268);

      hold.roomStepRef!.current = 2;
      act(() => seen.report!(short));
      expect(seen.offset!()).toBeCloseTo(268);

      act(() => hold.roomHandlersRef!.current!.shifted(400, 376, 268));
      expect(seen.offset!()).toBeCloseTo(268);
      act(() => hold.roomHandlersRef!.current!.landed());

      // and back
      hold.roomStepRef!.current = 3;
      act(() => hold.roomHandlersRef!.current!.shifted(24, 0, 0));
      expect(seen.offset!()).toBeCloseTo(268);
    });

    it("sizes the sheet itself when no layout brings it", () => {
      const { hold, seen } = start();
      hold.roomStepRef!.current = 2;
      act(() => seen.report!(short));
      expect((hold.layout!.room!.room as { value: number }).value).toBe(24);
      act(() => hold.roomHandlersRef!.current!.skipped());
      expect((hold.layout!.room!.room as { value: number }).value).toBe(400);
    });
  });
});
