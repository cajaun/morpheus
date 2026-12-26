import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { ConditionalFooterTray } from "./tray";

export const conditionalFooter: Demo = {
  id: "conditional-footer",
  label: "Conditional Footer",
  component: ConditionalFooterTray,
  steps: STEPS,
  caption: "the footer shows on the steps that need it",
  details: [
    ["Steps", "4"],
    ["Footer", "Steps 1, 2 and 4"],
    ["Without It", "Step 3"],
  ],
};
