import { TRAY_KEYBOARD_MAX_TRAVEL } from "../../animation/tray-keyboard-room";
import {
  HORIZONTAL_MARGIN,
  SCREEN_HEIGHT,
  TRAY_KEYBOARD_GAP,
  TRAY_KEYBOARD_TOP_GAP,
} from "../../constants";

// negative only for a sheet already past the limit
export const resolveTrayKeyboardRoom = (
  sheetHeight: number,
  safeAreaTop: number,
) =>
  SCREEN_HEIGHT -
  HORIZONTAL_MARGIN -
  sheetHeight -
  safeAreaTop -
  TRAY_KEYBOARD_TOP_GAP;

export const limitTrayKeyboardRoom = (
  sheetHeight: number,
  safeAreaTop: number,
) =>
  Math.min(
    TRAY_KEYBOARD_MAX_TRAVEL,
    resolveTrayKeyboardRoom(sheetHeight, safeAreaTop),
  );

// 0 when the whole sheet fits above the keyboard
export const resolveTrayKeyboardOverlap = (
  keyboardHeight: number,
  room: number,
) =>
  keyboardHeight <= 0
    ? 0
    : Math.max(0, keyboardHeight - TRAY_KEYBOARD_GAP - room);
