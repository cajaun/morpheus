import { Platform } from "react-native";

let enabled = false;

// experimental, lets iOS move a fullscreen boundary that brings the keyboard up or puts it away, call it once before any tray renders
export const setTrayKeyboardBoundaryMotion = (next: boolean) => {
  enabled = next;
};

// only iOS runs the keyboard's start inside an animation that native frames join
export const isTrayKeyboardBoundaryMotionEnabled = () =>
  enabled && Platform.OS === "ios";
