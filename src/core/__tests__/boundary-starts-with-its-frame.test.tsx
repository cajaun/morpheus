// the whole tray through sheets and pages that type because the parts alone never showed a start without a frame
import React from "react";
import { expect, it, jest } from "@jest/globals";
import { StyleSheet, Text, TextInput } from "react-native";
import TestRenderer from "react-test-renderer";
import type { SharedValue } from "react-native-reanimated";
import { Tray, TrayProvider, useTrayNavigation } from "../..";
import { styles } from "../visual-view/keyboard-fit/styles";

type KeyboardEvent = { height: number; progress: number };
type Listener = (event: KeyboardEvent) => void;

const mockKeyboard = {
  heading: false,
  visible: false,
  progress: new Set<SharedValue<number>>(),
  listeners: {} as Record<string, Set<Listener>>,
  subscribers: new Set<() => void>(),
  handler: null as { onStart?: Listener; onEnd?: Listener } | null,
};
// each start of a boundary's clock and whether the shell moves natively with it
const mockStarts: { generation: number; held: boolean }[] = [];
let mockHeld = false;

const KEYBOARD_REPORT_DELAY = 30;
// longer than a move settles because ios says that the keyboard is gone well after it looks gone
const KEYBOARD_HIDDEN_DELAY = 1500;
let mockHiddenTimer: ReturnType<typeof setTimeout> | undefined;

const mockMoveKeyboard = (up: boolean) => {
  if (mockKeyboard.heading === up) return;
  mockKeyboard.heading = up;

  setTimeout(() => {
    const event = { height: up ? 308 : 0, progress: up ? 1 : 0 };
    const tell = (name: string) =>
      mockKeyboard.listeners[name]?.forEach((listener) => listener(event));

    const land = () => {
      mockKeyboard.visible = up;
      mockKeyboard.handler?.onEnd?.(event);
      tell(up ? "keyboardDidShow" : "keyboardDidHide");
      mockKeyboard.subscribers.forEach((notify) => notify());
    };

    clearTimeout(mockHiddenTimer);
    mockKeyboard.handler?.onStart?.(event);
    tell(up ? "keyboardWillShow" : "keyboardWillHide");
    mockKeyboard.progress.forEach((value) => {
      value.value = event.progress;
    });

    if (up) land();
    else mockHiddenTimer = setTimeout(land, KEYBOARD_HIDDEN_DELAY);
  }, KEYBOARD_REPORT_DELAY);
};

jest.mock("react-native-keyboard-controller", () => {
  const { Animated } = require("react-native");
  const { useSharedValue } = require("react-native-reanimated");
  const { useSyncExternalStore } = require("react");
  const height = new Animated.Value(0);
  const progress = new Animated.Value(0);
  const subscribe = (notify: () => void) => {
    mockKeyboard.subscribers.add(notify);
    return () => mockKeyboard.subscribers.delete(notify);
  };

  return {
    KeyboardController: {
      isVisible: () => mockKeyboard.visible,
      preload: () => {},
      dismiss: () => Promise.resolve(mockMoveKeyboard(false)),
    },
    KeyboardEvents: {
      addListener: (name: string, listener: Listener) => {
        const listeners = (mockKeyboard.listeners[name] ??= new Set());
        listeners.add(listener);
        return { remove: () => listeners.delete(listener) };
      },
    },
    useKeyboardState: (select: (state: { isVisible: boolean }) => unknown) =>
      useSyncExternalStore(subscribe, () =>
        select({ isVisible: mockKeyboard.visible }),
      ),
    useKeyboardAnimation: () => ({ height, progress }),
    useReanimatedKeyboardAnimation: () => {
      const value = useSharedValue(0);
      mockKeyboard.progress.add(value);
      return { height: value, progress: value };
    },
    useGenericKeyboardHandler: (handler: typeof mockKeyboard.handler) => {
      mockKeyboard.handler = handler;
    },
  };
});
jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 47, bottom: 34, left: 0, right: 0 }),
}));
jest.mock("../animation/with-tray-keyboard-boundary-hold", () => {
  const actual = jest.requireActual<
    Record<string, (...args: unknown[]) => unknown>
  >("../animation/with-tray-keyboard-boundary-hold");

  return {
    withTrayKeyboardBoundaryHold: (...args: unknown[]) => {
      mockHeld = true;
      return actual.withTrayKeyboardBoundaryHold!(...args);
    },
  };
});
jest.mock("../transition/with-tray-transition-start", () => {
  const actual = jest.requireActual<
    Record<string, (...args: unknown[]) => unknown>
  >("../transition/with-tray-transition-start");

  return {
    ...actual,
    withTrayTransitionStart: (...args: unknown[]) => {
      if (args[6] === "layout") {
        mockStarts.push({ generation: args[5] as number, held: mockHeld });
        mockHeld = false;
      }

      return actual.withTrayTransitionStart!(...args);
    },
  };
});

let navigation: ReturnType<typeof useTrayNavigation>;
const Navigation = () => {
  navigation = useTrayNavigation();
  return null;
};

const footer = (
  <Tray.Footer>
    <Text>footer</Text>
  </Tray.Footer>
);
const field = (
  <Tray.Body>
    <Tray.TextInput autoFocus />
  </Tray.Body>
);
const page = {
  fullScreen: true,
  fullScreenCloseBehavior: "returnToShell",
} as const;

const Flow = () => (
  <Tray.Root>
    <Navigation />
    <Tray.Step key="typing" options={{ keyboardAware: true }}>
      {field}
      {footer}
    </Tray.Step>
    <Tray.Step key="typing page" options={{ ...page, keyboardAware: true }}>
      {field}
      {footer}
    </Tray.Step>
    <Tray.Step key="typing after" options={{ keyboardAware: true }}>
      {field}
      {footer}
    </Tray.Step>
    <Tray.Step key="page" options={{ ...page, keyboardAware: "onFocus" }}>
      <Tray.Body>
        <Text>page</Text>
      </Tray.Body>
      {footer}
    </Tray.Step>
    <Tray.Step key="typing last" options={{ keyboardAware: true }}>
      {field}
      {footer}
    </Tray.Step>
  </Tray.Root>
);

const wait = (time: number) =>
  new Promise((resolve) => setTimeout(resolve, time));

it("starts each fullscreen boundary once and with the sheet's frame", async () => {
  // updates commit on their own like on a phone because act would hide the renders in between
  const environment = globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean };
  const wasActEnvironment = environment.IS_REACT_ACT_ENVIRONMENT;
  environment.IS_REACT_ACT_ENVIRONMENT = false;
  jest.useRealTimers();

  const renderer = TestRenderer.create(
    <TrayProvider>
      <Flow />
    </TrayProvider>,
  );
  const laidOut = new WeakMap<object, number>();
  const layOut = (height: number) =>
    renderer.root
      .findAll(
        ({ type, props }) =>
          typeof type === "string" && typeof props.onLayout === "function",
      )
      .forEach(({ props, instance }) => {
        if (instance && laidOut.get(instance) === height) return;
        if (instance) laidOut.set(instance, height);
        props.onLayout({
          nativeEvent: { layout: { x: 0, y: 0, width: 390, height } },
        });
      });
  const focusable = () =>
    renderer.root.findAllByType(TextInput).forEach(({ instance }) => {
      const focus = (instance as { focus?: jest.Mock } | null)?.focus;
      focus?.mockImplementation?.(() => mockMoveKeyboard(true));
    });
  const settle = async (height: number, midway?: () => void) => {
    for (let frame = 0; frame < 30; frame += 1) {
      if (frame === 8) midway?.();
      focusable();
      layOut(height);
      await wait(16);
    }
  };

  await wait(50);
  navigation.open();
  // the first field asked for the keyboard before its focus was replaced
  mockMoveKeyboard(true);
  await settle(330);

  const moves: [name: string, height: number, move: () => void][] = [
    ["to a typing page", 800, () => navigation.next()],
    ["to a typing sheet", 330, () => navigation.next()],
    ["to a page", 800, () => navigation.next()],
    ["to a typing sheet for the first time", 330, () => navigation.next()],
    ["back to the page", 800, () => navigation.back()],
    ["to a typing sheet seen before", 330, () => navigation.next()],
    ["back to the page again", 800, () => navigation.back()],
    ["to the typing sheet before it", 330, () => navigation.back()],
  ];
  const seen: Record<string, boolean[]> = {};
  const clipped: Record<string, boolean> = {};
  const isClipped = () =>
    renderer.root.findAll(
      ({ type, props }) =>
        typeof type === "string" &&
        StyleSheet.flatten(props.style)?.top === styles.clip.top,
    ).length > 0;

  for (const [name, height, move] of moves) {
    mockStarts.length = 0;
    mockHeld = false;
    move();
    // a quick tap comes before the last move's keyboard is reported to have landed
    const progress = mockKeyboard.heading ? 1 : 0;
    const late = setInterval(() => {
      if (mockKeyboard.heading !== (progress === 1)) clearInterval(late);
      else mockKeyboard.handler?.onEnd?.({ height: 308 * progress, progress });
    }, 1);
    await settle(height, () => {
      clipped[name] = isClipped();
    });
    clearInterval(late);
    seen[name] = mockStarts.map(({ held }) => held);
  }

  clearTimeout(mockHiddenTimer);
  renderer.unmount();
  environment.IS_REACT_ACT_ENVIRONMENT = wasActEnvironment;
  expect(seen).toEqual(
    Object.fromEntries(moves.map(([name]) => [name, [true]])),
  );
  // its bottom edge stays round on every move
  expect(clipped).toEqual(
    Object.fromEntries(moves.map(([name]) => [name, true])),
  );
}, 20000);
