import { Easing } from "react-native-reanimated";

// sizes and motion measured from the recording this field copies
export const CODE_LENGTH = 6;

export const GROUP = CODE_LENGTH / 2;

export const GAP = 8;

export const GROUP_GAP = 24;

export const SLOT_HEIGHT = 50;

export const SLOT_RADIUS = 14;

export const BORDER = 2;

// the outline and the digits share one spring that settles without a bounce
export const SPRING = { damping: 74, mass: 1, stiffness: 1370 };

export const RISE = 25;

export const FADE = { duration: 180, easing: Easing.bezier(0, 0, 0.58, 1) };

export const PLACEHOLDER_OUT = { ...FADE, duration: 100 };

export const SHAKE = [-4, 3, -2, 0] as const;

export const SHAKE_SWING = { duration: 85, easing: Easing.inOut(Easing.quad) };

export const DIGIT_STYLE = {
  fontSize: 22,
  fontVariant: ["tabular-nums" as const],
  lineHeight: 28,
};

export const slotWidth = (width: number) => {
  "worklet";

  return (width - GAP * (CODE_LENGTH - 2) - GROUP_GAP) / CODE_LENGTH;
};
