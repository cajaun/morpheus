import React from "react";
import { LayoutChangeEvent, StyleProp, ViewStyle } from "react-native";

export type TrayStepContentProps = {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  pointerEvents?: "auto" | "none" | "box-none" | "box-only";
  scale?: boolean;
  anchorScaleToTop?: boolean;
  fullScreenBoundaryExit?: boolean;
  stepKey?: string;
  skipEntering?: boolean;
  // headers and footers never follow the transition's slide
  slides?: boolean;
  skipExiting?: boolean;
  // the step stays rendered but hidden
  hidden?: boolean;
  onLayout?: (event: LayoutChangeEvent) => void;
};
