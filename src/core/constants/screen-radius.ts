import { Dimensions, Platform } from "react-native";
import { initialWindowMetrics } from "react-native-safe-area-context";

type Screen = {
  width: number;
  height: number;
  scale: number;
  isPad: boolean;
  safeAreaTop: number;
  safeAreaBottom: number;
};

const X_SCREEN_RADIUS = 39;
const XR_SCREEN_RADIUS = 41.5;
const MINI_SCREEN_RADIUS = 44;
const IPAD_SCREEN_RADIUS = 18;
const X_SAFE_AREA_TOP = 44;

// keyed by size in points since a simulator reports the size of its device
const IPHONE_SCREEN_RADII: Record<string, number> = {
  "390x844": 47.33,
  "428x926": 53.33,
  "393x852": 55,
  "430x932": 55,
  "402x874": 62,
  "420x912": 62,
  "440x956": 62,
};

export const getScreenRadius = ({
  width,
  height,
  scale,
  isPad,
  safeAreaTop,
  safeAreaBottom,
}: Screen): number | undefined => {
  // an ipad with a home button has square corners
  if (isPad) {
    return safeAreaBottom > 0 ? IPAD_SCREEN_RADIUS : undefined;
  }

  const size = `${Math.min(width, height)}x${Math.max(width, height)}`;

  // the minis share this size and have a taller safe area
  if (size === "375x812") {
    return safeAreaTop > X_SAFE_AREA_TOP ? MINI_SCREEN_RADIUS : X_SCREEN_RADIUS;
  }

  if (size === "414x896") {
    return scale === 2 ? XR_SCREEN_RADIUS : X_SCREEN_RADIUS;
  }

  return IPHONE_SCREEN_RADII[size];
};

const readScreenRadius = () => {
  if (Platform.OS !== "ios") {
    return undefined;
  }

  const insets = initialWindowMetrics?.insets;

  return getScreenRadius({
    ...Dimensions.get("screen"),
    isPad: Platform.isPad,
    safeAreaTop: insets?.top ?? 0,
    safeAreaBottom: insets?.bottom ?? 0,
  });
};

export const SCREEN_RADIUS = readScreenRadius();
