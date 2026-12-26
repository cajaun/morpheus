// a fullscreen footer rests above the screen's edge
import { describe, expect, it } from "@jest/globals";
import React from "react";
import { StyleSheet } from "react-native";
import TestRenderer, { act } from "react-test-renderer";
import { SCREEN_HEIGHT } from "../constants";
import { TrayFooterTail } from "../footer-backdrop";
import { TrayFixedFooterBacking } from "../footer-backing";

describe("footer backing", () => {
  it("carries its color on past the footer's bottom edge", () => {
    let renderer!: TestRenderer.ReactTestRenderer;
    act(() => {
      renderer = TestRenderer.create(
        <TrayFixedFooterBacking color="#fff" frameStyle={{ height: 44 }} />,
      );
    });

    const tail = renderer.root.findByType(TrayFooterTail);
    const style = StyleSheet.flatten(
      tail.find((node) => node.props.style !== undefined).props.style,
    );

    expect(style).toMatchObject({
      backgroundColor: "#fff",
      height: SCREEN_HEIGHT,
      top: "100%",
    });
  });
});
