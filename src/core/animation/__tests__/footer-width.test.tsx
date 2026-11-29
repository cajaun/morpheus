import React from "react";
import { describe, expect, it } from "@jest/globals";
import TestRenderer, { act } from "react-test-renderer";
import {
  EXPAND_FROM_TRIGGER_COLLAPSED_HORIZONTAL_MARGIN,
  HORIZONTAL_MARGIN,
  SCREEN_WIDTH,
  TRAY_SHEET_BODY_HORIZONTAL_PADDING,
} from "../../constants";
import { useTrayVisibilityStyles } from "../use-tray-visibility-styles";
import {
  TRAY_FOOTER_ROW_WIDTH,
  TrayFooterWidthProvider,
  useTrayFooterWidth,
} from "../../tray-footer-width";

// worklet hooks evaluate at once so the footer width reads as a plain value
jest.mock("react-native-reanimated", () => {
  const Reanimated = jest.requireActual("react-native-reanimated/mock");

  return {
    ...Reanimated,
    interpolate: (
      value: number,
      input: readonly number[],
      output: readonly number[],
    ) =>
      output[0] +
      ((value - input[0]) / (input[1] - input[0])) * (output[1] - output[0]),
    useAnimatedStyle: (updater: () => object) => updater(),
    useDerivedValue: (updater: () => unknown) => ({ value: updater() }),
  };
});

const shared = <T,>(value: T) => ({ value });
const SHEET_ROW_WIDTH =
  SCREEN_WIDTH - HORIZONTAL_MARGIN * 2 - TRAY_SHEET_BODY_HORIZONTAL_PADDING * 2;

const renderFooterWidth = ({
  originProgress,
  shouldUseOriginTransition = true,
  originFrame,
  origin,
}: {
  originProgress: number;
  shouldUseOriginTransition?: boolean;
  originFrame?: { x: number; y: number; width: number; height: number };
  origin?: "fullScreenFooter";
}) => {
  let styles!: ReturnType<typeof useTrayVisibilityStyles>;
  const Probe = () => {
    styles = useTrayVisibilityStyles({
      originProgress: shared(originProgress),
      originFrame: originFrame ? shared(originFrame) : undefined,
      shouldUseOriginTransition,
      surfaceOpacity: shared(1),
      transition: { open: "expandFromTrigger", origin },
    });
    return null;
  };

  act(() => {
    TestRenderer.create(<Probe />);
  });

  return {
    width: styles.footerContentWidth.value,
    frameWidth: (styles.footerContentFrameStyle as unknown as { width: number }).width,
  };
};

describe("footer row width", () => {
  it("starts on the fixed trigger width when nothing was measured", () => {
    expect(renderFooterWidth({ originProgress: 0 }).width).toBe(
      SCREEN_WIDTH - EXPAND_FROM_TRIGGER_COLLAPSED_HORIZONTAL_MARGIN * 2,
    );
  });

  it("starts on the measured trigger's width", () => {
    expect(
      renderFooterWidth({
        originProgress: 0,
        originFrame: { x: 40, y: 300, width: 120, height: 44 },
      }).width,
    ).toBe(120);
  });

  it("follows the origin clock to the sheet grid", () => {
    const half = renderFooterWidth({
      originProgress: 0.5,
      originFrame: { x: 40, y: 300, width: 120, height: 44 },
    });

    expect(half.width).toBeCloseTo((120 + SHEET_ROW_WIDTH) / 2);
    expect(renderFooterWidth({ originProgress: 1 }).width).toBe(SHEET_ROW_WIDTH);
  });

  it("keeps a footer origin without a measured trigger on the sheet grid", () => {
    expect(
      renderFooterWidth({ originProgress: 0, origin: "fullScreenFooter" }).width,
    ).toBe(SHEET_ROW_WIDTH);
  });

  it("holds the sheet grid outside a trigger origin", () => {
    expect(
      renderFooterWidth({ originProgress: 0, shouldUseOriginTransition: false })
        .width,
    ).toBe(SHEET_ROW_WIDTH);
  });

  it("lays the footer content out at the width it hands out", () => {
    const { width, frameWidth } = renderFooterWidth({
      originProgress: 0.25,
      originFrame: { x: 40, y: 300, width: 120, height: 44 },
    });

    expect(frameWidth).toBe(width);
  });

  it("is readable from the footer and null outside one", () => {
    const value = shared(200) as never;
    let inside: unknown = "unset";
    let outside: unknown = "unset";
    const Inside = () => {
      inside = useTrayFooterWidth();
      return null;
    };
    const Outside = () => {
      outside = useTrayFooterWidth();
      return null;
    };

    act(() => {
      TestRenderer.create(
        <>
          <TrayFooterWidthProvider value={value}>
            <Inside />
          </TrayFooterWidthProvider>
          <Outside />
        </>,
      );
    });

    expect(inside).toEqual({ width: value, restWidth: SHEET_ROW_WIDTH });
    expect(TRAY_FOOTER_ROW_WIDTH).toBe(SHEET_ROW_WIDTH);
    expect(outside).toBeNull();
  });
});
