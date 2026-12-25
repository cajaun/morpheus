import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { StepsFullScreenKeyboardTray } from "./tray";

export const stepsFullscreenKeyboard: Demo = {
  id: "steps-fullscreen-keyboard",
  label: "Steps, Fullscreen, Keyboard",
  component: StepsFullScreenKeyboardTray,
  steps: STEPS,
  caption: "two steps, then a page, then the keyboard",
  details: [
    ["Steps", "4"],
    ["Full Screen", "Step 3"],
    ["Keyboard", "Step 4"],
  ],
};
