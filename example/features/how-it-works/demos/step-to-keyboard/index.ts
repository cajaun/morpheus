import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { StepToKeyboardTray } from "./tray";

export const stepToKeyboard: Demo = {
  id: "step-to-keyboard",
  label: "Step to Keyboard",
  component: StepToKeyboardTray,
  steps: STEPS,
  caption: "the tray and the keyboard rise together",
  details: [
    ["Steps", "2"],
    ["Keyboard", "Step 2"],
    ["Footer", "Step 2"],
  ],
};
