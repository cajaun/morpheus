import { Easing } from "react-native-reanimated";

export const BEAT_DURATION = 1700;
export const TOUCH_AT = 0.5;
export const MOVE_AT = 0.72;
export const DRAG_FROM = 0.08;
export const DRAG_TO = 0.4;
export const DRAG_DISTANCE = 186;

const SHEET_EASING = Easing.bezierFn(0.4, 0.6, 0.15, 1);

const eased = (time: number) => {
  "worklet";

  return SHEET_EASING(Math.max(0, Math.min(1, time)));
};

export const positionAt = (clock: number) => {
  "worklet";
  const beat = Math.floor(clock);

  return beat + eased((clock - beat - MOVE_AT) / (1 - MOVE_AT));
};

export const dragAt = (clock: number, number: number) => {
  "worklet";

  return eased((clock - number - DRAG_FROM) / (DRAG_TO - DRAG_FROM));
};
