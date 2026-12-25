import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { ExpandFromTriggerTray } from "./tray";

export const expandFromTrigger: Demo = {
  id: "expand-from-trigger-basic",
  label: "Expand From Trigger",
  component: ExpandFromTriggerTray,
  steps: STEPS,
  expands: true,
  caption: "the tray grows out of the button you tap",
  details: [
    ["Steps", "1"],
    ["Opens", "From its trigger"],
    ["Closes", "Into its trigger"],
  ],
};
