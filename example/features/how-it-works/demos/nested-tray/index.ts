import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { NestedTray } from "./tray";

export const nestedTray: Demo = {
  id: "nested-tray",
  label: "Nested Tray",
  component: NestedTray,
  steps: STEPS,
  caption: "a second tray opens over the page",
  details: [
    ["Steps", "3"],
    ["Full Screen", "Step 2"],
    ["Tray on Top", "Delivery speed"],
  ],
};
