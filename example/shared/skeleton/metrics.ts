import {
  TRAY_HEADER_CLOSE_BUTTON_SIZE,
  TRAY_PRIMARY_BUTTON_HEIGHT,
} from "react-native-morpheus/constants";

// everything is drawn in the points of the real trays on a 390 wide phone and scaled down as one piece
export const PHONE_WIDTH = 390;
export const PHONE_HEIGHT = 844;
export const PHONE_RADIUS = 62;
export const RING = 11;

export const SHEET_MARGIN = 8;
export const SHEET_RADIUS = 40;
export const SHEET_PADDING = 28;
export const SCREEN_PADDING = 32;
// where a tray stops growing, just under the status bar
export const SHEET_TOP_LIMIT = 67;
export const KEYBOARD_HEIGHT = 308;

export const HEADER_TOP = 29;
export const HEADER_BUTTON = TRAY_HEADER_CLOSE_BUTTON_SIZE;
// from the header's buttons to the first line under it
export const SHEET_HEADER_GAP = 21;
export const SCREEN_HEADER_GAP = 16;
export const SECTION_TOP = 24;
export const SECTION_BOTTOM = 24;
export const ITEM_GAP = 16;

export const BUTTON_HEIGHT = TRAY_PRIMARY_BUTTON_HEIGHT;
export const SHEET_BUTTON_BOTTOM = 28;
export const SCREEN_BUTTON_BOTTOM = 36;
// from the last line of content to the footer's button
export const FOOTER_GAP = 28;

// the button on the page behind, the one that opens the tray
export const TRIGGER_INSET = 24;
export const TRIGGER_BOTTOM = 40;

export const TOUCH_SIZE = 58;

export const maxSheetHeight = (keyboard: boolean) =>
  PHONE_HEIGHT -
  SHEET_TOP_LIMIT -
  SHEET_MARGIN -
  (keyboard ? KEYBOARD_HEIGHT : 0);
