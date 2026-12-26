import {
  EXPAND_FROM_TRIGGER_COLLAPSED_BOTTOM_INSET,
  EXPAND_FROM_TRIGGER_COLLAPSED_HEIGHT,
  EXPAND_FROM_TRIGGER_COLLAPSED_HORIZONTAL_MARGIN,
  HORIZONTAL_MARGIN,
  SCREEN_HEIGHT,
  SCREEN_WIDTH,
} from "../constants";

// the trigger's window frame where a zero size means nothing was measured
export type TrayOriginFrame = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export const NO_TRAY_ORIGIN_FRAME: TrayOriginFrame = {
  x: 0,
  y: 0,
  width: 0,
  height: 0,
};

export type TrayCollapsedOriginFrame = {
  left: number;
  top: number;
  width: number;
  height: number;
  radius: number;
  measured: boolean;
};

export const hasMeasuredOriginFrame = (
  frame: TrayOriginFrame | undefined,
) => {
  "worklet";

  return frame !== undefined && frame.width > 0 && frame.height > 0;
};

// a measured trigger wins over the fixed bottom frame on both ends of the trigger clock
export const resolveCollapsedOriginFrame = (
  frame: TrayOriginFrame | undefined,
  fallbackBottom: number,
): TrayCollapsedOriginFrame => {
  "worklet";

  if (frame !== undefined && hasMeasuredOriginFrame(frame)) {
    return {
      left: frame.x,
      top: frame.y,
      width: frame.width,
      height: frame.height,
      radius: frame.height / 2,
      measured: true,
    };
  }

  return {
    left: EXPAND_FROM_TRIGGER_COLLAPSED_HORIZONTAL_MARGIN,
    top:
      SCREEN_HEIGHT - fallbackBottom - EXPAND_FROM_TRIGGER_COLLAPSED_HEIGHT,
    width: SCREEN_WIDTH - EXPAND_FROM_TRIGGER_COLLAPSED_HORIZONTAL_MARGIN * 2,
    height: EXPAND_FROM_TRIGGER_COLLAPSED_HEIGHT,
    radius: EXPAND_FROM_TRIGGER_COLLAPSED_HEIGHT / 2,
    measured: false,
  };
};

// the open tray reaches below its trigger so its rounder corners never let the trigger show
export const resolveOriginRestingBottom = (
  frame: TrayOriginFrame | undefined,
  bottomAnchor: number,
) => {
  "worklet";

  if (frame === undefined || !hasMeasuredOriginFrame(frame)) {
    return bottomAnchor;
  }

  const triggerBottom = SCREEN_HEIGHT - frame.y - frame.height;

  return Math.min(
    bottomAnchor,
    Math.max(
      HORIZONTAL_MARGIN,
      triggerBottom - EXPAND_FROM_TRIGGER_COLLAPSED_BOTTOM_INSET,
    ),
  );
};
