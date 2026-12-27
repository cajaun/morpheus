import { SCREEN_RADIUS } from "./screen-radius";

export const HORIZONTAL_MARGIN = 8;
const FALLBACK_BORDER_RADIUS = 40;

// the margin comes off so the tray and the screen curve around one center
export const getTrayRadius = (screenRadius: number | undefined) =>
  screenRadius === undefined
    ? FALLBACK_BORDER_RADIUS
    : screenRadius - HORIZONTAL_MARGIN;

export const BORDER_RADIUS = getTrayRadius(SCREEN_RADIUS);
export const BACKDROP_OPACITY = 1 / 3;

export const TRAY_HEADER_HORIZONTAL_PADDING = 28;
export const TRAY_SHEET_BODY_HORIZONTAL_PADDING = 28;
export const TRAY_FULL_SCREEN_BODY_HORIZONTAL_PADDING = 32;

export const TRAY_HEADER_PADDING_TOP = 29;
export const TRAY_HEADER_PADDING_BOTTOM = 21;
export const TRAY_HEADER_CONTENT_HEIGHT = 40;
export const TRAY_HEADER_CLOSE_BUTTON_SIZE = 40;
export const TRAY_HEADER_CLOSE_ICON_SIZE = 16;
export const TRAY_SECTION_PADDING_TOP = 24;
export const TRAY_SECTION_PADDING_BOTTOM = 24;
export const TRAY_ITEM_GAP = 16;
export const TRAY_ITEM_RADIUS = 24;
export const TRAY_VERTICAL_PADDING = 28;
export const TRAY_FOOTER_PADDING_TOP = 28;
export const TRAY_FOOTER_PADDING_BOTTOM = 28;
export const TRAY_SECTION_ACTION_GAP = TRAY_FOOTER_PADDING_TOP;
export const TRAY_SECTION_ACTION_PADDING_BOTTOM = TRAY_FOOTER_PADDING_BOTTOM;
export const TRAY_PRIMARY_BUTTON_HEIGHT = 50;
// a sheet's top edge stops this far below the safe area
export const TRAY_MAX_HEIGHT_TOP_GAP = 45;
// a tall sheet rises to this far below the safe area with the keyboard up
export const TRAY_KEYBOARD_TOP_GAP = 21;
// two-point clearance above the keyboard
export const TRAY_KEYBOARD_GAP = 2;

export const FULL_SCREEN_HEADER_HORIZONTAL_PADDING =
  TRAY_HEADER_HORIZONTAL_PADDING;
export const FULL_SCREEN_HEADER_PADDING_TOP = 29;
export const FULL_SCREEN_HEADER_BOTTOM_GAP = 16;
export const FULL_SCREEN_CONTROL_SIZE = 44;
