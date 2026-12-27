import {
  TRAY_HEADER_CLOSE_BUTTON_SIZE,
  TRAY_PRIMARY_BUTTON_HEIGHT,
} from "react-native-morpheus/constants";

export const PHONE_WIDTH = 390;
export const PHONE_HEIGHT = 844;
export const PHONE_RADIUS = 62;
export const RING = 11;

export const SHEET_MARGIN = 8;
export const SHEET_RADIUS = PHONE_RADIUS - SHEET_MARGIN;
export const SHEET_PADDING = 28;
export const SCREEN_PADDING = 32;
export const SHEET_TOP = 92;
export const TYPING_SHEET_TOP = 68;
export const KEYBOARD_HEIGHT = 308;
export const KEYBOARD_GAP = 6;

export const HEADER_TOP = 29;
export const HEADER_BUTTON = TRAY_HEADER_CLOSE_BUTTON_SIZE;
export const SHEET_HEADER_GAP = 21;
export const SCREEN_HEADER_GAP = 16;
export const SECTION_TOP = 24;
export const SECTION_BOTTOM = 24;
export const ITEM_GAP = 16;

export const BUTTON_HEIGHT = TRAY_PRIMARY_BUTTON_HEIGHT;
export const SHEET_BUTTON_BOTTOM = 28;
export const SCREEN_BUTTON_BOTTOM = 36;
export const FOOTER_GAP = 28;

export const TRIGGER_INSET = 24;
export const TRIGGER_BOTTOM = 40;

export const TOUCH_SIZE = 58;

export const maxSheetHeight = (keyboard: boolean) =>
  keyboard
    ? PHONE_HEIGHT - TYPING_SHEET_TOP - KEYBOARD_HEIGHT - KEYBOARD_GAP
    : PHONE_HEIGHT - SHEET_TOP - SHEET_MARGIN;
