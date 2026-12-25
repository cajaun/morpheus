import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { FullScreenToKeyboardTray } from "./tray";

export const fullscreenToKeyboard: Demo = {
  id: "fullscreen-to-keyboard",
  label: "Fullscreen to Keyboard",
  component: FullScreenToKeyboardTray,
  steps: STEPS,
  caption: "a page shrinks back to a tray as the keyboard rises",
  details: [
    ["Steps", "3"],
    ["Full Screen", "Step 2, with a tray on top"],
    ["Keyboard", "Step 3"],
  ],
};
