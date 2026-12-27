// every resting state a step can have and every move between two of them
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  jest,
} from "@jest/globals";
import React from "react";
import { StyleSheet, View } from "react-native";
import TestRenderer, { act } from "react-test-renderer";

const mockKeyboardVisible = { current: false };
const mockListeners: Record<string, (event: { height: number }) => void> = {};

jest.mock("react-native-reanimated", () => {
  const { View: Host } =
    jest.requireActual<typeof import("react-native")>("react-native");

  return {
    __esModule: true,
    default: { View: Host },
    useAnimatedStyle: (updater: () => object) => updater(),
    runOnUI: (worklet: (...args: unknown[]) => void) => worklet,
  };
});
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
jest.mock("react-native-worklets", () => ({
  scheduleOnRN: (call: (...args: unknown[]) => void, ...args: unknown[]) =>
    call(...args),
}));
jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 47, bottom: 34, left: 0, right: 0 }),
}));

/* eslint-disable import/first */
import { Animated } from "react-native";
import * as KeyboardMock from "react-native-keyboard-controller";
import { HORIZONTAL_MARGIN, SCREEN_HEIGHT } from "../../constants";
import {
  doesKeyboardCarryBoundary,
  doesKeyboardStayAcrossBoundary,
  resolveKeyboardBoundaryIntent,
  resolveKeyboardSheetTransitionIntent,
} from "../../input/keyboard-transition";
import {
  NO_KEYBOARD_BOUNDARY,
  NO_KEYBOARD_BOUNDARY_FULL_SCREEN,
  TrayFullScreenKeyboardContext,
  TrayKeyboardBoundaryContext,
  TrayKeyboardLeavingContext,
  TrayKeyboardStickyContext,
  TrayShellTransitionContext,
  type TrayShellTransitionValue,
} from "../contexts";
import {
  TrayKeyboardFitSheet,
  TrayKeyboardSheetContext,
} from "../keyboard-fit";
import { startTrayKeyboardRoomShift } from "../../animation/tray-keyboard-room";
import type { TrayKeyboardGate } from "../../transition/keyboard-gate";
import {
  type TrayKeyboardStepHold,
  TrayKeyboardStepHoldContext,
} from "../keyboard-step-hold";
import {
  TrayFooterKeyboardRegion,
  TrayKeyboardStickyRegion,
} from "../keyboard-sticky-region";
import type { TrayTransitionContract } from "../../../runtime/types";
/* eslint-enable import/first */

const { keyboard } = KeyboardMock as unknown as {
  keyboard: Record<"height" | "progress", { setValue: (v: number) => void }>;
};
const KEYBOARD = 308;
const LIFT = KEYBOARD - 2;

const SHORT = 330;
// as tall as a sheet gets
const TALL = SCREEN_HEIGHT - HORIZONTAL_MARGIN - 92;

type State = { page: boolean; types: boolean; height: number };

const STATES: Record<string, State> = {
  "short sheet": { page: false, types: false, height: SHORT },
  "tall sheet": { page: false, types: false, height: TALL },
  "short typing sheet": { page: false, types: true, height: SHORT },
  "tall typing sheet": { page: false, types: true, height: TALL },
  page: { page: true, types: false, height: SCREEN_HEIGHT },
  "typing page": { page: true, types: true, height: SCREEN_HEIGHT },
};
const NAMES = Object.keys(STATES);
const MOVES = NAMES.flatMap((from) => NAMES.map((to) => [from, to] as const));
const PAIRS = MOVES.flatMap(([from, over]) =>
  NAMES.map((to) => [from, over, to] as const),
);

const contractOf = (from: State, to: State) =>
  ({
    generation: 1,
    stepChanged: true,
    fullScreenChanged: from.page !== to.page,
    from: {
      trayId: "tray",
      mode: from.page ? "fullScreen" : "sheet",
      keyboardAware: from.types,
    },
    to: {
      trayId: "tray",
      mode: to.page ? "fullScreen" : "sheet",
      keyboardAware: to.types,
    },
  }) as unknown as TrayTransitionContract;

const raise = (progress: number) => {
  keyboard.height.setValue(-KEYBOARD * progress);
  keyboard.progress.setValue(progress);
};

const ROUNDS = 40;

const mounted: TestRenderer.ReactTestRenderer[] = [];

// what native animates while the shell moves
type Timing = {
  value: Animated.Value;
  from: number;
  to: number;
  done: () => void;
};
const timings: Timing[] = [];

const play = (share: number) =>
  act(() => {
    timings.forEach(({ value, from, to }) =>
      value.setValue(from + (to - from) * share),
    );
    if (share === 1) timings.splice(0).forEach(({ done }) => done());
  });

const createTray = (first: State) => {
  const compensation = { value: 0 };
  const hold = {
    up: new Animated.Value(0),
    down: new Animated.Value(0),
    contentUp: new Animated.Value(0),
    contentDown: new Animated.Value(0),
    compensation,
    moving: false,
    clipGlideRef: {
      current: null as { value: Animated.Value; to: number } | null,
    },
    roomStepRef: { current: 0 },
    roomHandlersRef: {
      current: null as {
        shifted: (room: number, change: number, back: number) => void;
        landed: () => void;
        skipped: () => void;
      } | null,
    },
    layout: {
      room: {
        generation: { value: 0 },
        from: { value: 0 },
        to: { value: 0 },
        room: { value: 400 },
        change: { value: 0 },
        safeAreaTop: { value: 47 },
        onShifted: (room: number, change: number, back: number) =>
          act(() => hold.roomHandlersRef.current!.shifted(room, change, back)),
        onLanded: () => {},
        onSkipped: () => act(() => hold.roomHandlersRef.current!.skipped()),
      },
      offset: { value: 0 },
      compensation,
      frameTop: { value: -1 },
      journey: {
        holdsFrame: { value: 0 },
        turnedTo: { value: -1 },
        unfinished: { value: 0 },
      },
      keptBase: { value: 0 },
      glide: {
        generation: { value: 0 },
        shift: { value: 0 },
        shiftGeneration: { value: 0 },
      },
    },
  };
  // both ends rest on one offset
  const shift = (amount: number) => {
    const next =
      (hold.up as unknown as { __getValue: () => number }).__getValue() +
      amount;
    hold.up.setValue(next);
    hold.down.setValue(next);
  };
  let from = first;
  let to = first;
  let moving = false;
  let generation = 0;
  let progress = 1;
  // the shell's frame as its own clock lays it out
  let frame = first;
  let report: (height: number) => void = () => {};
  let clipFrom = 0;
  let renderer: TestRenderer.ReactTestRenderer | undefined;

  const Sheet = () => {
    report = React.useContext(TrayKeyboardSheetContext)!.reportSheetHeight;
    return <View testID="sheet" />;
  };

  const clockOf = () => ({
    morphProgress: { value: progress },
    startedGeneration: { value: generation },
    layoutStartedGeneration: { value: generation },
    completedGeneration: { value: moving ? generation - 1 : generation },
  });

  const render = () => {
    const contract = contractOf(from, to);
    const crosses = moving && contract.fullScreenChanged;
    const leavesSheet = moving && !from.page && from.types;
    const leavesPage = moving && from.page && from.types;
    const clock = {
      ...clockOf(),
      generation: moving ? generation : 0,
      fullScreenChanged: crosses,
    };
    const boundary = crosses
      ? {
          carries: doesKeyboardCarryBoundary(contract),
          stays: doesKeyboardStayAcrossBoundary(contract),
          moving: true,
          sheetHeight: from.page ? to.height : from.height,
          fromFullScreen: from.page,
          toFullScreen: to.page,
        }
      : to.page
        ? NO_KEYBOARD_BOUNDARY_FULL_SCREEN
        : NO_KEYBOARD_BOUNDARY;
    // the lease a leaving step keeps until its keyboard is gone
    const sticky =
      (!to.page && to.types) ||
      (leavesSheet && !(to.page && to.types) && mockKeyboardVisible.current);
    const footerFollows =
      !(!to.page && to.types) &&
      ((to.page && to.types) || (leavesPage && mockKeyboardVisible.current));
    const element = (
      <TrayShellTransitionContext.Provider
        value={
          { trayTransitionStart: clock } as unknown as TrayShellTransitionValue
        }
      >
        <TrayKeyboardBoundaryContext.Provider value={boundary}>
          <TrayKeyboardStickyContext.Provider value={sticky}>
            <TrayFullScreenKeyboardContext.Provider value={footerFollows}>
              <TrayKeyboardLeavingContext.Provider value={sticky && !to.types}>
                <TrayKeyboardStepHoldContext.Provider
                  value={{ ...hold, shift } as unknown as TrayKeyboardStepHold}
                >
                  <TrayKeyboardStickyRegion
                    capable
                    enabled={!to.page && !crosses}
                  >
                    <TrayKeyboardFitSheet>
                      <Sheet />
                    </TrayKeyboardFitSheet>
                    <TrayFooterKeyboardRegion>
                      <View testID="footer" />
                    </TrayFooterKeyboardRegion>
                  </TrayKeyboardStickyRegion>
                </TrayKeyboardStepHoldContext.Provider>
              </TrayKeyboardLeavingContext.Provider>
            </TrayFullScreenKeyboardContext.Provider>
          </TrayKeyboardStickyContext.Provider>
        </TrayKeyboardBoundaryContext.Provider>
      </TrayShellTransitionContext.Provider>
    );

    // a view above the one that writes only hears of it as it renders again
    for (let pass = 0; pass < 2; pass += 1) {
      act(() => {
        if (renderer) renderer.update(element);
        else {
          renderer = TestRenderer.create(element);
          mounted.push(renderer);
        }
      });
    }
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
  const find = (testID: string) =>
    renderer!.root.find(
      ({ type, props }) => typeof type === "string" && props.testID === testID,
    );

  // what is on screen
  const look = () => {
    const between = (value: (state: State) => number) =>
      frame === to || progress === 0
        ? value(frame)
        : value(frame) + (value(to) - value(frame)) * progress;
    const margin = between(({ page }) => (page ? 0 : HORIZONTAL_MARGIN));
    const height = between(({ height: tall }) => tall);
    const offset = offsetFrom(find("sheet"));
    const [clip] = renderer!.root.findAll(
      ({ type, props }) =>
        typeof type === "string" &&
        StyleSheet.flatten(props.style)?.overflow === "hidden",
    );
    const sheetBottom = SCREEN_HEIGHT - margin + offset;
    // the view around the clip gives up the shell's margin
    let holder = clip?.parent ?? null;

    while (
      holder &&
      (typeof holder.type !== "string" ||
        typeof StyleSheet.flatten(holder.props.style)?.left !== "number")
    ) {
      holder = holder.parent;
    }

    const inset =
      (StyleSheet.flatten(holder?.props.style)?.bottom as number) ?? 0;
    const cut = clip ? SCREEN_HEIGHT - inset + offsetFrom(clip) : Infinity;

    return {
      top: sheetBottom - height,
      bottom: Math.min(sheetBottom, cut),
      footer: offsetFrom(find("footer")),
    };
  };

  const keyboardGoes = (types: boolean) => {
    mockKeyboardVisible.current = types;
    act(() => {
      if (types) mockListeners.keyboardWillShow!({ height: KEYBOARD });
      else mockListeners.keyboardWillHide!({ height: 0 });
      raise(types ? 1 : 0);
      if (types) mockListeners.keyboardDidShow!({ height: KEYBOARD });
      else mockListeners.keyboardDidHide!({ height: 0 });
    });
  };

  render();
  if (!first.page) act(() => report(first.height));
  if (first.types) keyboardGoes(true);
  render();

  return {
    look,
    go: (next: State) => {
      const contract = contractOf(from, next);
      const step = resolveKeyboardSheetTransitionIntent(contract);
      const crossing = resolveKeyboardBoundaryIntent(contract);
      to = next;
      generation += 1;
      progress = 0;
      moving = true;
      hold.moving =
        step.entersKeyboard ||
        step.leavesKeyboard ||
        crossing.entersKeyboard ||
        crossing.leavesKeyboard ||
        doesKeyboardStayAcrossBoundary(contract);
      hold.roomStepRef.current =
        step.isSheetStepTransition && from.types && next.types ? generation : 0;
      render();
      clipFrom = (
        hold.clipGlideRef.current!.value as unknown as {
          __getValue: () => number;
        }
      ).__getValue();
      if (!next.page && !contract.fullScreenChanged) {
        act(() => report(next.height));
      }
      if (step.isSheetStepTransition && from.types && next.types) {
        // the layout animation of the sheet brings its room along
        startTrayKeyboardRoomShift(
          {
            keyboardHeight: { value: KEYBOARD },
            keyboardProgress: { value: 1 },
            hold: hold.layout,
          } as unknown as TrayKeyboardGate,
          clockOf() as never,
          generation,
          next.height,
          true,
        );
      }
      render();
    },
    // partway on the one clock a move between two typing steps has
    at: (share: number) => {
      progress = share;
      const { to: end, value } = hold.clipGlideRef.current!;
      play(share);
      act(() => value.setValue(clipFrom + (end - clipFrom) * share));
      render();
    },
    // the last frame of the move with the shell and the keyboard at their ends
    arrive: () => {
      const contract = contractOf(from, to);
      progress = 1;
      frame = to;
      play(1);
      if (from.types !== to.types) keyboardGoes(to.types);
      if (doesKeyboardStayAcrossBoundary(contract)) {
        const { to: end, value } = hold.clipGlideRef.current!;
        act(() => value.setValue(end));
      }
      render();
    },
    land: () => {
      act(() => hold.roomHandlersRef.current!.landed());
      moving = false;
      hold.moving = false;
      from = to;
      render();
      if (!to.page) act(() => report(to.height));
      render();
    },
  };
};

// where a tray that was never anywhere else rests
const restOf = (state: State) => {
  raise(0);
  mockKeyboardVisible.current = false;
  const seen = createTray(state).look();
  timings.length = 0;
  return seen;
};

const expectSame = (
  seen: ReturnType<ReturnType<typeof createTray>["look"]>,
  wanted: typeof seen,
) => {
  expect(seen.top).toBeCloseTo(wanted.top);
  expect(seen.bottom).toBeCloseTo(wanted.bottom);
  expect(seen.footer).toBeCloseTo(wanted.footer);
};

describe("every move between two steps", () => {
  afterEach(() => {
    act(() => mounted.splice(0).forEach((tray) => tray.unmount()));
  });

  beforeEach(() => {
    jest.spyOn(Animated, "timing").mockImplementation(((
      value: Animated.Value,
      { toValue }: { toValue: number },
    ) => ({
      start: (done?: (result: { finished: boolean }) => void) =>
        timings.push({
          value,
          from: (value as unknown as { __getValue: () => number }).__getValue(),
          to: toValue,
          done: () => done?.({ finished: true }),
        }),
    })) as never);
    timings.length = 0;
    raise(0);
    mockKeyboardVisible.current = false;
  });

  it("knows all of them", () => {
    expect(NAMES).toHaveLength(6);
    expect(MOVES).toHaveLength(36);
    expect(PAIRS).toHaveLength(216);
  });

  it.each(NAMES)("rests a %s above its keyboard", (name) => {
    const state = STATES[name]!;
    const { bottom, top } = restOf(state);
    const margin = state.page ? 0 : HORIZONTAL_MARGIN;

    expect(bottom).toBeCloseTo(
      SCREEN_HEIGHT - margin - (state.types && !state.page ? LIFT : 0),
    );
    if (!state.page) {
      expect(top).toBeCloseTo(
        state.height === TALL
          ? state.types
            ? 68
            : 92
          : SCREEN_HEIGHT - margin - SHORT - (state.types ? LIFT : 0),
      );
    }
  });

  it.each(MOVES)("starts from the frame on screen, %s to %s", (from, to) => {
    const tray = createTray(STATES[from]!);
    const before = tray.look();
    tray.go(STATES[to]!);
    expectSame(tray.look(), before);
  });

  // the shell's frame is laid out from one end to the other on the same clock
  it.each(
    MOVES.filter(([from, to]) =>
      doesKeyboardStayAcrossBoundary(contractOf(STATES[from]!, STATES[to]!)),
    ),
  )("moves every edge evenly, %s to %s", (from, to) => {
    const tray = createTray(STATES[from]!);
    const before = tray.look();
    const rest = restOf(STATES[to]!);
    raise(1);
    mockKeyboardVisible.current = true;
    tray.go(STATES[to]!);

    [0, 0.25, 0.5, 0.75, 1].forEach((share) => {
      tray.at(share);
      const { bottom, footer, top } = tray.look();
      expect(top).toBeCloseTo(before.top + (rest.top - before.top) * share);
      expect(bottom).toBeCloseTo(
        before.bottom + (rest.bottom - before.bottom) * share,
      );
      expect(footer).toBeCloseTo(before.footer);
    });
  });

  // the page remembers the sheet before it
  it.each(
    PAIRS.filter(
      ([from, over, to]) =>
        STATES[from]!.types &&
        !STATES[from]!.page &&
        over === "typing page" &&
        STATES[to]!.types &&
        !STATES[to]!.page,
    ),
  )("moves every edge evenly, %s to %s to %s", (from, over, to) => {
    const rest = restOf(STATES[to]!);
    raise(0);
    mockKeyboardVisible.current = false;
    const tray = createTray(STATES[from]!);
    tray.go(STATES[over]!);
    tray.arrive();
    tray.land();
    const before = tray.look();
    tray.go(STATES[to]!);

    [0, 0.25, 0.5, 0.75, 1].forEach((share) => {
      tray.at(share);
      const { bottom, top } = tray.look();
      expect(top).toBeCloseTo(before.top + (rest.top - before.top) * share);
      expect(bottom).toBeCloseTo(
        before.bottom + (rest.bottom - before.bottom) * share,
      );
    });
  });

  it.each(MOVES)("lands where it was heading, %s to %s", (from, to) => {
    const rest = restOf(STATES[to]!);
    raise(0);
    mockKeyboardVisible.current = false;
    const tray = createTray(STATES[from]!);
    tray.go(STATES[to]!);
    tray.arrive();
    expectSame(tray.look(), rest);
    tray.land();
    expectSame(tray.look(), rest);
  });

  it.each(PAIRS)("leaves nothing behind, %s to %s to %s", (from, over, to) => {
    const rest = restOf(STATES[to]!);
    raise(0);
    mockKeyboardVisible.current = false;
    const tray = createTray(STATES[from]!);

    [over, to].forEach((next) => {
      const before = tray.look();
      tray.go(STATES[next]!);
      expectSame(tray.look(), before);
      tray.arrive();
      tray.land();
    });
    expectSame(tray.look(), rest);
  });

  // anything a move leaves over adds up on the way round
  it.each(PAIRS)("goes round many times, %s to %s to %s", (from, over, to) => {
    const rest = restOf(STATES[to]!);
    raise(0);
    mockKeyboardVisible.current = false;
    const tray = createTray(STATES[from]!);
    const written = jest.spyOn(Animated.Value.prototype, "setValue");

    for (let round = 0; round < ROUNDS; round += 1) {
      [over, to, from].forEach((next) => {
        const before = tray.look();
        tray.go(STATES[next]!);
        expectSame(tray.look(), before);
        tray.arrive();
        tray.land();
        if (next === to) expectSame(tray.look(), rest);
      });
    }

    const largest = Math.max(
      ...written.mock.calls.map(([value]) => Math.abs(value as number)),
    );
    written.mockRestore();
    // ios takes the packed values apart as floats
    expect(largest).toBeLessThan(2 ** 24);
  });
});
