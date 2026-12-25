import { Dimensions, PixelRatio } from "react-native";
import { TRAY_PRIMARY_BUTTON_HEIGHT } from "react-native-morpheus/constants";

const { width: windowWidth } = Dimensions.get("window");

export const BUTTON_HEIGHT = TRAY_PRIMARY_BUTTON_HEIGHT;

export const BUTTON_WIDTH = windowWidth * 0.82;

export const GAP = 10;

// the primary keeps just under half the row once split
export const COLLAPSED_RATIO = 0.49;

export const PIXEL_RATIO = PixelRatio.get();
