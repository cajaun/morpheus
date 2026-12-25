// an auto focused field tells the keyboard gate its step is bringing the keyboard up
import React from "react";
import { describe, expect, it, jest } from "@jest/globals";
import TestRenderer, { act } from "react-test-renderer";
import type { SharedValue } from "react-native-reanimated";
import { TrayTextInput, type TrayTextInputRef } from "../text-input";
import { TrayKeyboardGateContext } from "../../core/visual-view/contexts";
import { TrayTransitionStartProvider } from "../../core/transition-start";
import type { TrayKeyboardGate } from "../../core/transition/keyboard-gate";
import { TextInput } from "react-native";
import {
  DEFAULT_TRAY_STEP_OPTIONS,
  TrayStepOptionsProvider,
} from "../../runtime/tray-store-context";

jest.mock("../../runtime/tray-context", () => ({
  useTrayScope: () => "tray",
  useTrayHostActions: () => ({
    anticipateKeyboard: jest.fn(),
    registerFocusable: jest.fn(() => () => {}),
  }),
}));

jest.mock("../../telemetry/tray-step-timing", () => ({
  markTrayStepKeyboardFocus: jest.fn(),
  markTrayStepKeyboardFocusRequested: jest.fn(),
}));

const shared = (value: number) => ({ value }) as SharedValue<number>;

const renderField = (autoFocus: boolean) => {
  const focusRequestedGeneration = shared(0);
  const gate = { focusRequestedGeneration } as unknown as TrayKeyboardGate;
  const transitionStart = { generation: 9 } as never;

  act(() => {
    TestRenderer.create(
      <TrayKeyboardGateContext.Provider value={gate}>
        <TrayTransitionStartProvider value={transitionStart}>
          <TrayTextInput autoFocus={autoFocus} />
        </TrayTransitionStartProvider>
      </TrayKeyboardGateContext.Provider>,
      { createNodeMock: () => ({ focus: jest.fn() }) },
    );
  });

  return focusRequestedGeneration;
};

describe("TrayTextInput and the keyboard gate", () => {
  it("marks its step change when it auto focuses", () => {
    expect(renderField(true).value).toBe(9);
  });

  it("leaves the gate alone when it waits for a tap", () => {
    expect(renderField(false).value).toBe(0);
  });

  it("waits for a shell that rides the keyboard to move before it focuses", () => {
    const renderWaiting = (takes: boolean) => {
      const field = React.createRef<TrayTextInputRef>();
      let give: (() => void) | undefined;
      const gate = {
        focusRequestedGeneration: shared(0),
        focusWhenMoving: (generation: number, focusField: () => void) => {
          expect(generation).toBe(9);
          give = focusField;
          return takes;
        },
      } as unknown as TrayKeyboardGate;

      act(() => {
        TestRenderer.create(
          <TrayKeyboardGateContext.Provider value={gate}>
            <TrayTransitionStartProvider value={{ generation: 9 } as never}>
              <TrayTextInput ref={field} autoFocus />
            </TrayTransitionStartProvider>
          </TrayKeyboardGateContext.Provider>,
        );
      });

      // the preset's field shares one mocked focus between instances
      const focus = field.current!.focus as unknown as jest.Mock;
      const calls = focus.mock.calls.length;

      return { calls, focus, give: () => give?.() };
    };

    const waiting = renderWaiting(true);
    waiting.give();
    expect(waiting.focus.mock.calls.length).toBe(waiting.calls + 1);

    // only a step the gate leaves alone focuses while it mounts
    const before = waiting.focus.mock.calls.length;
    expect(renderWaiting(true).calls).toBe(before);
    expect(renderWaiting(false).calls).toBe(before + 1);
  });

  it("defaults to the keyboard its step declared and lets the field override it", () => {
    const renderTyped = (keyboardType?: "number-pad") => {
      let renderer!: TestRenderer.ReactTestRenderer;
      act(() => {
        renderer = TestRenderer.create(
          <TrayStepOptionsProvider
            value={{ ...DEFAULT_TRAY_STEP_OPTIONS, keyboardType: "email-address" }}
          >
            <TrayTextInput keyboardType={keyboardType} />
          </TrayStepOptionsProvider>,
        );
      });
      return renderer.root.findByType(TextInput).props.keyboardType;
    };

    expect(renderTyped()).toBe("email-address");
    expect(renderTyped("number-pad")).toBe("number-pad");
  });
});
