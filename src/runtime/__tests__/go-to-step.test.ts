// a jump over several steps is one move
import { describe, expect, it, jest } from "@jest/globals";
import { createTrayRuntimeStore } from "../store/create-tray-runtime-store";

const open = () => {
  const anticipateKeyboard = jest.fn();
  const store = createTrayRuntimeStore({
    anticipateKeyboard,
    dismissFocusedInputs: () => undefined,
    registerFocusable: () => () => undefined,
  });

  store.actions.registerTray("root", {
    steps: [
      { key: "home", content: null },
      { key: "middle", content: null },
      { key: "typing", content: null, options: { keyboardAware: true } },
    ],
  });
  store.actions.openTray("root");

  return { anticipateKeyboard, store };
};

describe("go to step", () => {
  it("moves forward and back from the step on screen", () => {
    const { store } = open();
    const generation = store.getState().lastTransition!.generation;

    store.actions.goToStep("typing");
    expect(store.getState().lastTransition).toMatchObject({
      generation: generation + 1,
      reason: "nextStep",
      from: { stepKey: "home" },
      to: { stepKey: "typing" },
    });

    store.actions.goToStep("home");
    expect(store.getState().lastTransition).toMatchObject({
      reason: "previousStep",
      from: { stepKey: "typing" },
      to: { stepKey: "home" },
    });
  });

  it("warms the keyboard for the step it lands on", () => {
    const { anticipateKeyboard, store } = open();
    store.actions.goToStep("middle");
    expect(anticipateKeyboard).not.toHaveBeenCalled();
    store.actions.goToStep("typing");
    expect(anticipateKeyboard).toHaveBeenCalledTimes(1);
  });

  it("ignores a key the tray does not have", () => {
    const { store } = open();
    const state = store.getState();
    store.actions.goToStep("missing");
    expect(store.getState()).toBe(state);
  });
});
