import { SHEET_MARGIN, SHEET_RADIUS } from "../metrics";

export type ButtonFrame = { height: number; inset: number; bottom: number };

export const openingSheet = (
  openness: number,
  height: number,
  button: ButtonFrame | null,
) => {
  "worklet";

  if (!button) {
    return {
      borderRadius: SHEET_RADIUS,
      bottom: SHEET_MARGIN,
      height,
      left: SHEET_MARGIN,
      opacity: 1,
      right: SHEET_MARGIN,
      transform: [{ translateY: (1 - openness) * (height + SHEET_MARGIN) }],
    };
  }

  const between = (closed: number, open: number) =>
    closed + (open - closed) * openness;

  return {
    borderRadius: between(button.height / 2, SHEET_RADIUS),
    bottom: between(button.bottom, SHEET_MARGIN),
    height: between(button.height, height),
    left: between(button.inset, SHEET_MARGIN),
    opacity: openness > 0 ? 1 : 0,
    right: between(button.inset, SHEET_MARGIN),
    transform: [{ translateY: 0 }],
  };
};
