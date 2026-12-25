import { SCREEN_WIDTH } from "react-native-morpheus/constants";

export const WARNING_RED = "#FF1F45";

export const MUTED_TEXT = "#9FA1A8";

export const DARK_TEXT = "#25272D";

export const CARD_ADDRESS = "0xc608:···e9cb";

export const SECONDARY_ACTION = "#F3F4F6";

// where this screen puts its trigger, the tray measures the trigger and grows out of it wherever it is
export const TRIGGER_SIDE_MARGIN = 28;

export const TRIGGER_BOTTOM_GAP = 2;

export const TRIGGER_WIDTH = SCREEN_WIDTH - TRIGGER_SIDE_MARGIN * 2;

export const BACKUP_WARNING_GAP = 20;

// the split finishes inside the first part of the collapse, so Cancel is fully covered before the tray reaches the trigger
export const FOOTER_SPLIT_START = 0.3;
