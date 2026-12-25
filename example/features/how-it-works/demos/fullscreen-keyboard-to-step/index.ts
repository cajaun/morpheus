import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { FullScreenKeyboardToStepTray } from "./tray";

export const fullscreenKeyboardToStep: Demo = {
  id: "fullscreen-keyboard-to-step",
  label: "Fullscreen Keyboard to Step",
  component: FullScreenKeyboardToStepTray,
  steps: STEPS,
  caption: "the page shrinks to a tray, the keyboard stays up",
  details: [
    ["Steps", "3"],
    ["Full Screen", "Step 2"],
    ["Keyboard", "Steps 2 and 3"],
  ],
};
