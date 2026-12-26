import {
  HORIZONTAL_MARGIN,
  SCREEN_HEIGHT,
  TRAY_MAX_HEIGHT_TOP_GAP,
} from "./constants";

// content past this height scrolls
export const resolveMaxSheetHeight = (safeAreaTop: number) =>
  SCREEN_HEIGHT - HORIZONTAL_MARGIN - safeAreaTop - TRAY_MAX_HEIGHT_TOP_GAP;
