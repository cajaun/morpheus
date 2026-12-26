import { describe, expect, it, jest } from "@jest/globals";
import React from "react";
import { ScrollView, Text } from "react-native";
import TestRenderer, { act } from "react-test-renderer";

jest.mock("react-native-keyboard-controller", () =>
  jest.requireActual<object>("react-native-keyboard-controller/jest"),
);

// eslint-disable-next-line import/first
import { TraySection } from "../section";

describe("Tray.Section scrollRef", () => {
  it("hands over the section's scroll view", () => {
    const ref = React.createRef<ScrollView>();
    let renderer!: TestRenderer.ReactTestRenderer;

    act(() => {
      renderer = TestRenderer.create(
        <TraySection scrollable scrollRef={ref}>
          <Text>Row</Text>
        </TraySection>,
      );
    });

    expect(typeof ref.current?.scrollTo).toBe("function");
    act(() => renderer.unmount());
    expect(ref.current).toBeNull();
  });
});
