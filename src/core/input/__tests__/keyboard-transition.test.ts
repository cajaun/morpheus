import { describe, expect, it } from "@jest/globals";
import {
  doesKeyboardCarryBoundary,
  isKeyboardAwareSheetStepTransition,
  resolveKeyboardBoundaryIntent,
  resolveKeyboardSheetTransitionIntent,
} from "../keyboard-transition";

type TransitionOptions = {
  fromKeyboardAware?: boolean;
  toKeyboardAware?: boolean;
  fromMode?: "sheet" | "fullScreen";
  toMode?: "sheet" | "fullScreen";
};

const transition = ({
  fromKeyboardAware = false,
  toKeyboardAware = false,
  fromMode = "sheet",
  toMode = "sheet",
}: TransitionOptions = {}) =>
  ({
    generation: 1,
    reason: "nextStep",
    direction: "forward",
    boundary: "sheetToSheet",
    from: {
      trayId: "tray",
      stepIndex: 0,
      stepKey: "from",
      mode: fromMode,
      keyboardAware: fromKeyboardAware,
    },
    to: {
      trayId: "tray",
      stepIndex: 1,
      stepKey: "to",
      mode: toMode,
      keyboardAware: toKeyboardAware,
    },
    stepChanged: true,
    pageChanged: false,
    fullScreenChanged: fromMode !== toMode,
    sharedRegions: [],
  }) as const;

describe("keyboard sheet transition intent", () => {
  it("classifies a regular sheet to keyboard sheet transition", () => {
    const intent = resolveKeyboardSheetTransitionIntent(
      transition({ toKeyboardAware: true }),
    );

    expect(intent).toEqual({
      isSheetStepTransition: true,
      sourceOwnsKeyboard: false,
      targetOwnsKeyboard: true,
      entersKeyboard: true,
      leavesKeyboard: false,
    });
    expect(isKeyboardAwareSheetStepTransition(transition({ toKeyboardAware: true }))).toBe(
      true,
    );
  });

  it("keeps keyboard-to-keyboard transitions on the same handoff path", () => {
    const keyboardHandoff = transition({
      fromKeyboardAware: true,
      toKeyboardAware: true,
    });
    const intent = resolveKeyboardSheetTransitionIntent(keyboardHandoff);

    expect(intent.isSheetStepTransition).toBe(true);
    expect(intent.entersKeyboard).toBe(false);
    expect(intent.leavesKeyboard).toBe(false);
    expect(isKeyboardAwareSheetStepTransition(keyboardHandoff)).toBe(true);
  });

  it("classifies leaving the keyboard without treating it as an entry", () => {
    const intent = resolveKeyboardSheetTransitionIntent(
      transition({ fromKeyboardAware: true }),
    );

    expect(intent.leavesKeyboard).toBe(true);
    expect(intent.entersKeyboard).toBe(false);
  });

  it("does not classify fullscreen boundaries as sheet keyboard handoffs", () => {
    const intent = resolveKeyboardSheetTransitionIntent(
      transition({ fromKeyboardAware: false, toKeyboardAware: true, toMode: "fullScreen" }),
    );

    expect(intent.isSheetStepTransition).toBe(false);
    expect(intent.entersKeyboard).toBe(false);
    expect(isKeyboardAwareSheetStepTransition(transition({ toMode: "fullScreen" }))).toBe(
      false,
    );
  });
});

describe("keyboard at a fullscreen boundary", () => {
  const boundary = (options: TransitionOptions) =>
    resolveKeyboardBoundaryIntent({
      ...transition(options),
      fullScreenChanged: true,
      stepChanged: true,
    } as Parameters<typeof resolveKeyboardBoundaryIntent>[0]);

  it("starts with the keyboard on the way into and out of a fullscreen keyboard step", () => {
    expect(
      boundary({ toMode: "fullScreen", toKeyboardAware: true }),
    ).toEqual({ entersKeyboard: true, leavesKeyboard: false });
    expect(
      boundary({ fromMode: "fullScreen", fromKeyboardAware: true }),
    ).toEqual({ entersKeyboard: false, leavesKeyboard: true });
  });

  it("waits for nothing when the keyboard stays up or is never involved", () => {
    const none = { entersKeyboard: false, leavesKeyboard: false };

    expect(
      boundary({
        toMode: "fullScreen",
        fromKeyboardAware: true,
        toKeyboardAware: true,
      }),
    ).toEqual(none);
    expect(boundary({ toMode: "fullScreen" })).toEqual(none);
    expect(
      resolveKeyboardBoundaryIntent(transition({ toKeyboardAware: true })),
    ).toEqual(none);
  });

  it("starts with the keyboard between fullscreen and a sheet's keyboard step too", () => {
    expect(
      boundary({ fromMode: "fullScreen", toKeyboardAware: true }),
    ).toEqual({ entersKeyboard: true, leavesKeyboard: false });
    expect(
      boundary({ fromKeyboardAware: true, toMode: "fullScreen" }),
    ).toEqual({ entersKeyboard: false, leavesKeyboard: true });
  });

  it("carries the shell only for a sheet's own keyboard step", () => {
    const carries = (options: TransitionOptions) =>
      doesKeyboardCarryBoundary(
        transition(options) as Parameters<typeof doesKeyboardCarryBoundary>[0],
      );

    expect(carries({ fromMode: "fullScreen", toKeyboardAware: true })).toBe(true);
    expect(carries({ fromKeyboardAware: true, toMode: "fullScreen" })).toBe(true);

    // a fullscreen keyboard step moves its footer, never its shell
    expect(carries({ toMode: "fullScreen", toKeyboardAware: true })).toBe(false);
    expect(carries({ fromMode: "fullScreen", fromKeyboardAware: true })).toBe(false);
    expect(
      carries({
        fromKeyboardAware: true,
        toMode: "fullScreen",
        toKeyboardAware: true,
      }),
    ).toBe(false);
    expect(carries({ toKeyboardAware: true })).toBe(false);
  });
});
