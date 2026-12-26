import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { ScrollableFormTray } from "./tray";

export const scrollableForm: Demo = {
  id: "scrollable-form",
  label: "Scrollable Form",
  component: ScrollableFormTray,
  steps: STEPS,
  caption: "a form too tall for the tray scrolls to each field",
  details: [
    ["Steps", "3"],
    ["Keyboard", "Step 2, scrolls"],
    ["Fields", "7"],
  ],
};
