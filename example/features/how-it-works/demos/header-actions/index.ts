import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { HeaderActionsTray } from "./tray";

export const headerActions: Demo = {
  id: "header-actions",
  label: "Left and Right Actions",
  component: HeaderActionsTray,
  steps: STEPS,
  caption: "a header holds an action on each side",
  details: [
    ["Steps", "3"],
    ["Left", "Back"],
    ["Right", "Opens step 3"],
  ],
};
