import { Easing } from "react-native-reanimated";

// each step rests, takes a tap and moves on, timed as shares of one beat
export const BEAT_DURATION = 1700;
export const TOUCH_AT = 0.5;
export const MOVE_AT = 0.72;
// a list is dragged and let go before the tap
export const DRAG_FROM = 0.08;
export const DRAG_TO = 0.4;
export const DRAG_DISTANCE = 186;

const SHEET_EASING = Easing.bezierFn(0.4, 0.6, 0.15, 1);

const eased = (time: number) => {
  "worklet";

  return SHEET_EASING(Math.max(0, Math.min(1, time)));
};

// 0 and count + 1 are the closed tray and each step sits on its number
export const positionAt = (clock: number) => {
  "worklet";
  const beat = Math.floor(clock);

  return beat + eased((clock - beat - MOVE_AT) / (1 - MOVE_AT));
};

// how far through its drag a step's list is
export const dragAt = (clock: number, number: number) => {
  "worklet";

  return eased((clock - number - DRAG_FROM) / (DRAG_TO - DRAG_FROM));
};
