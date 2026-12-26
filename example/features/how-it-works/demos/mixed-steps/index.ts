import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { MixedStepsTray } from "./tray";

export const mixedSteps: Demo = {
  id: "mixed-steps",
  label: "Mixed Steps",
  component: MixedStepsTray,
  steps: STEPS,
  caption: "a tray, a page and the keyboard in one flow",
  details: [
    ["Steps", "4"],
    ["Full Screen", "Step 3"],
    ["Keyboard", "Step 4"],
  ],
};
