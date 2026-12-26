// a list with a search has a keyboard only once the search is tapped, the steps around it have to know which it is
import { describe, expect, it } from "@jest/globals";
import { resolveKeyboardSheetTransitionIntent } from "../../core/input/keyboard-transition";
import { createTrayRuntimeStore } from "../store/create-tray-runtime-store";

const open = () => {
  const keyboard = { visible: false };
  const store = createTrayRuntimeStore({
    anticipateKeyboard: () => undefined,
    isKeyboardVisible: () => keyboard.visible,
    dismissFocusedInputs: () => undefined,
    registerFocusable: () => () => undefined,
  });

  store.actions.registerTray("root", {
    steps: [
      { key: "list", content: null, options: { keyboardAware: "onFocus" } },
      { key: "phone", content: null, options: { keyboardAware: true } },
    ],
  });
  store.actions.openTray("root");

  return {
    keyboard,
    store,
    intent: () =>
      resolveKeyboardSheetTransitionIntent(store.getState().lastTransition),
  };
};

describe("a step whose keyboard waits for a tap", () => {
  it("brings the keyboard up with the next step when nothing was tapped", () => {
    const { store, intent } = open();
    store.actions.nextStep();
    expect(intent()).toMatchObject({ entersKeyboard: true });
  });

  it("keeps the keyboard for the next step when it is up", () => {
    const { keyboard, store, intent } = open();
    keyboard.visible = true;
    store.actions.nextStep();
    expect(intent()).toMatchObject({
      entersKeyboard: false,
      sourceOwnsKeyboard: true,
      targetOwnsKeyboard: true,
    });
  });

  it("puts the keyboard away with the step that goes back to it", () => {
    const { keyboard, store, intent } = open();
    store.actions.nextStep();
    keyboard.visible = true;
    store.actions.previousStep();
    expect(intent()).toMatchObject({ leavesKeyboard: true });
  });
});
