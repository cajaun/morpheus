// an auto focused field tells the keyboard gate its step is bringing the keyboard up
import React from "react";
import { describe, expect, it, jest } from "@jest/globals";
import TestRenderer, { act } from "react-test-renderer";
import type { SharedValue } from "react-native-reanimated";
import { TrayTextInput } from "../text-input";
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
