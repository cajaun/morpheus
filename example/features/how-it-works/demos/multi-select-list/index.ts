import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { MultiSelectListTray } from "./tray";

export const multiSelectList: Demo = {
  id: "multi-select-list",
  label: "Multi-Select List",
  component: MultiSelectListTray,
  steps: STEPS,
  caption: "pick a few rows, then see them side by side",
  details: [
    ["Steps", "3"],
    ["Scrolls", "Steps 2 and 3"],
    ["Footer", "Steps 2 and 3"],
  ],
};
