import React from "react";
import { StyleSheet, Text } from "react-native";
import { describe, expect, it, jest } from "@jest/globals";
import TestRenderer, { act } from "react-test-renderer";
import { TrayFullScreenKeyboardContext } from "../contexts";
import { TrayFooterKeyboardRegion } from "../keyboard-sticky-region";
import { TrayKeyboardSticky } from "../../../primitives/keyboard-sticky";
import {
  DEFAULT_TRAY_STEP_OPTIONS,
  TrayStepOptionsProvider,
} from "../../../runtime/tray-store-context";

// a keyboard fully up, 300 points tall
jest.mock("react-native-keyboard-controller", () => {
  const { Animated } = jest.requireActual("react-native") as typeof import("react-native");
  const height = new Animated.Value(-300);
  const progress = new Animated.Value(1);

  return { useKeyboardAnimation: () => ({ height, progress }) };
});

const offsets = (element: React.ReactElement) => {
  let renderer: TestRenderer.ReactTestRenderer;
  act(() => {
    renderer = TestRenderer.create(element);
  });

  return renderer!.root
    .findAll((node) => typeof node.type === "string")
    .map((node) => StyleSheet.flatten(node.props.style)?.transform)
    .filter((transform) => Array.isArray(transform))
    .map((transform) => (transform as { translateY: number }[])[0]!.translateY);
};

describe("fullscreen footer keyboard region", () => {
  const region = (follows: boolean | null) => (
    <TrayFullScreenKeyboardContext.Provider value={follows}>
      <TrayFooterKeyboardRegion>
        <Text>Continue</Text>
      </TrayFooterKeyboardRegion>
    </TrayFullScreenKeyboardContext.Provider>
  );

  it("sits above the keyboard on a fullscreen keyboard step", () => {
    // the keyboard's height plus the two-point gap the sheet uses
    expect(offsets(region(true))).toEqual([-298]);
  });

  it("rests at zero when the sheet carries the footer", () => {
    expect(offsets(region(false)).map(Math.abs)).toEqual([0]);
  });

  it("adds nothing to a tray that never uses the keyboard", () => {
    expect(offsets(region(null))).toEqual([]);
  });
});

describe("Tray.KeyboardSticky", () => {
  const sticky = (fullScreen: boolean, keyboardAware: boolean) => (
    <TrayStepOptionsProvider
      value={{ ...DEFAULT_TRAY_STEP_OPTIONS, fullScreen, keyboardAware }}
    >
      <TrayKeyboardSticky>
        <Text>Continue</Text>
      </TrayKeyboardSticky>
    </TrayStepOptionsProvider>
  );

  it("follows the keyboard on a fullscreen keyboard step only", () => {
    expect(offsets(sticky(true, true))).toEqual([-298]);
    // a sheet moves as a whole, moving the control too would lift it twice
    expect(offsets(sticky(false, true))).toEqual([]);
    expect(offsets(sticky(true, false))).toEqual([]);
  });
});
