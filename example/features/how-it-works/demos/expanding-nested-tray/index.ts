import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { ExpandingNestedTray } from "./tray";

export const expandingNestedTray: Demo = {
  id: "expanding-nested-tray",
  label: "Expanding Nested Tray",
  component: ExpandingNestedTray,
  steps: STEPS,
  caption: "the second tray grows out of the page's button",
  details: [
    ["Steps", "3"],
    ["Pages", "2 on step 2"],
    ["Trays on Top", "From the footer and info"],
  ],
};
