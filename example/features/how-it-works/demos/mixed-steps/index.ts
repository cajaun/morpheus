import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { MixedStepsTray } from "./tray";

export const mixedSteps: Demo = {
  id: "mixed-steps",
  label: "Mixed Steps",
  component: MixedStepsTray,
  steps: STEPS,
  caption: "one flow with a bit of everything",
  details: [
    ["Steps", "8"],
    ["Pages", "2 on step 5"],
    ["Keyboard", "Steps 3 to 6"],
  ],
};
