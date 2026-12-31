import { StyleSheet, type StyleProp, type ViewStyle } from "react-native";
import { DEFAULT_FULL_SCREEN_BACKGROUND_SCALE } from "./viewport";
import type {
  ResolvedTrayStepOptions,
  TrayStepOptions,
} from "./types";

// unstyled text is black in both color schemes so the tray under it stays white
export const DEFAULT_TRAY_STYLE: ViewStyle = { backgroundColor: "white" };

// one result per authored style because the presenter compares styles by identity
const coloredStyles = new WeakMap<object, StyleProp<ViewStyle>>();

// a class name may carry the color and nothing here can read it
const resolveTrayStyle = (
  style: StyleProp<ViewStyle>,
  className?: string,
): StyleProp<ViewStyle> => {
  if (className || StyleSheet.flatten(style)?.backgroundColor != null) {
    return style;
  }

  if (typeof style !== "object" || style === null) {
    return DEFAULT_TRAY_STYLE;
  }

  const colored = coloredStyles.get(style) ?? [style, DEFAULT_TRAY_STYLE];
  coloredStyles.set(style, colored);

  return colored;
};

export const DEFAULT_TRAY_STEP_OPTIONS: ResolvedTrayStepOptions = {
  hasFooter: false,
  scale: true,
  keyboardAware: false,
  keyboardOnFocus: false,
  fullScreen: false,
  shouldScaleBackground: false,
  fullScreenBackgroundScale: 1,
  fullScreenDraggable: true,
  fullScreenCloseBehavior: "dismiss",
  fullScreenTransition: "morph",
  fullScreenSafeAreaTop: false,
  style: DEFAULT_TRAY_STYLE,
  className: undefined,
  footerStyle: undefined,
  preload: true,
};

export const resolveTrayStepOptions = (
  options?: TrayStepOptions,
): ResolvedTrayStepOptions => {
  const requestedBackgroundScale = options?.fullScreenBackgroundScale;
  const fullScreen =
    options?.fullScreen ?? DEFAULT_TRAY_STEP_OPTIONS.fullScreen;
  const shouldScaleBackground =
    fullScreen &&
    (options?.shouldScaleBackground ??
      DEFAULT_TRAY_STEP_OPTIONS.shouldScaleBackground);
  const resolvedBackgroundScale =
    shouldScaleBackground &&
    requestedBackgroundScale !== undefined &&
    Number.isFinite(requestedBackgroundScale) &&
    requestedBackgroundScale >= 0
      ? requestedBackgroundScale
      : shouldScaleBackground
        ? DEFAULT_FULL_SCREEN_BACKGROUND_SCALE
        : 1;

  return {
    // fill every option so callers never branch on missing fields
    ...DEFAULT_TRAY_STEP_OPTIONS,
    ...options,
    style: resolveTrayStyle(options?.style, options?.className),
    keyboardAware: Boolean(options?.keyboardAware),
    keyboardOnFocus: options?.keyboardAware === "onFocus",
    fullScreen,
    shouldScaleBackground,
    fullScreenBackgroundScale: resolvedBackgroundScale,
  };
};
