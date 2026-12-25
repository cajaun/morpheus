import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { StepToFullScreenKeyboardTray } from "./tray";

export const stepToFullscreenKeyboard: Demo = {
  id: "step-to-fullscreen-keyboard",
  label: "Step to Fullscreen Keyboard",
  component: StepToFullScreenKeyboardTray,
  steps: STEPS,
  caption: "a tray opens into a page you type on",
  details: [
    ["Steps", "2"],
    ["Full Screen", "Step 2"],
    ["Keyboard", "Step 2"],
  ],
};
