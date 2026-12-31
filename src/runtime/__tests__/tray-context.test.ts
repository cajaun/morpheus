import { describe, expect, it } from "@jest/globals";
import { StyleSheet, type StyleProp, type ViewStyle } from "react-native";
import { DEFAULT_FULL_SCREEN_BACKGROUND_SCALE } from "../../core/constants";
import { resolveTrayStepOptions } from "../tray-context";

// runtime option normalization before presenter payload creation
describe("resolveTrayStepOptions", () => {
  it("keeps fullscreen background scale neutral by default", () => {
    expect(resolveTrayStepOptions().shouldScaleBackground).toBe(false);
    expect(resolveTrayStepOptions().fullScreenBackgroundScale).toBe(1);
    expect(
      resolveTrayStepOptions({ fullScreen: true }).fullScreenBackgroundScale,
    ).toBe(1);
    expect(
      resolveTrayStepOptions({
        fullScreen: true,
        fullScreenBackgroundScale: 0.94,
      }).fullScreenBackgroundScale,
    ).toBe(1);
    expect(
      resolveTrayStepOptions({ shouldScaleBackground: true })
        .shouldScaleBackground,
    ).toBe(false);
    expect(
      resolveTrayStepOptions({ shouldScaleBackground: true })
        .fullScreenBackgroundScale,
    ).toBe(1);
  });

  it("uses the computed fullscreen background scale when scaling is enabled", () => {
    const computedOptions = resolveTrayStepOptions({
      fullScreen: true,
      shouldScaleBackground: true,
    });

    expect(computedOptions.shouldScaleBackground).toBe(true);
    expect(computedOptions.fullScreenBackgroundScale).toBe(
      DEFAULT_FULL_SCREEN_BACKGROUND_SCALE,
    );
  });

  it("uses a valid fullscreen background scale override only when scaling is enabled", () => {
    expect(
      resolveTrayStepOptions({
        fullScreen: true,
        shouldScaleBackground: true,
        fullScreenBackgroundScale: 0.94,
      })
        .fullScreenBackgroundScale,
    ).toBe(0.94);
  });

  it("falls back to the computed scale when an enabled override is invalid", () => {
    expect(
      resolveTrayStepOptions({
        fullScreen: true,
        shouldScaleBackground: true,
        fullScreenBackgroundScale: Number.NaN,
      })
        .fullScreenBackgroundScale,
    ).toBe(DEFAULT_FULL_SCREEN_BACKGROUND_SCALE);
  });
});

describe("tray color", () => {
  const colorOf = (options?: Parameters<typeof resolveTrayStepOptions>[0]) =>
    StyleSheet.flatten(resolveTrayStepOptions(options).style)?.backgroundColor;

  it("starts white", () => {
    expect(colorOf()).toBe("white");
    expect(colorOf({ fullScreen: true })).toBe("white");
  });

  it.each(["#1C1C1C", "transparent"])("gives way to %s", (backgroundColor) => {
    const style = { backgroundColor };

    expect(resolveTrayStepOptions({ style }).style).toBe(style);
  });

  it("leaves the color to a class name", () => {
    expect(colorOf({ className: "bg-[#1C1C1C]" })).toBeUndefined();
  });

  it("keeps the rest of a style that sets no color", () => {
    const style: StyleProp<ViewStyle> = [
      { borderRadius: 20 },
      { backgroundColor: undefined },
    ];
    const resolved = resolveTrayStepOptions({ style }).style;

    expect(StyleSheet.flatten(resolved)).toEqual({
      borderRadius: 20,
      backgroundColor: "white",
    });
    expect(resolveTrayStepOptions({ style }).style).toBe(resolved);
  });

  it("never colors the footer because the tray already sits behind it", () => {
    expect(resolveTrayStepOptions().footerStyle).toBeUndefined();
  });
});
