import React from "react";
import Animated, { type SharedValue } from "react-native-reanimated";

// the footer measures first in a step commit so the step's height includes it
export type TrayStepFooterMetrics = {
  // 0 without a footer
  heightRef: { current: number };
  height: SharedValue<number>;
  // set by the sheet to re-report the content height after the footer alone resized
  remeasureContentRef: { current: (() => void) | null };
};

export const TrayStepFooterMetricsContext =
  React.createContext<TrayStepFooterMetrics | null>(null);

// holds the footer at the sheet grid width
export const TrayStepFooterFrameStyleContext =
  React.createContext<React.ComponentProps<typeof Animated.View>["style"]>(
    undefined,
  );

// the pinned footer layer element for trays that render footers per step
export const TrayStepFooterRegionContext =
  React.createContext<React.ReactNode>(null);

// read by the backing inside the sheet so the two fade as one
export type TrayStepFooterMotionFlags = {
  skipEntering: boolean;
  fullScreenBoundaryExit: boolean;
};

export const TrayStepFooterMotionFlagsContext =
  React.createContext<TrayStepFooterMotionFlags>({
    skipEntering: false,
    fullScreenBoundaryExit: false,
  });
