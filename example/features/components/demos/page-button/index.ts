import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { FullScreenKeyboardPageButtonTray } from "./tray";

export const pageButton: Demo = {
  id: "page-button",
  label: "Page Button",
  component: FullScreenKeyboardPageButtonTray,
  steps: STEPS,
  caption: "each step brings its own button",
  details: [
    ["Steps", "4"],
    ["Full Screen", "Step 3"],
    ["Button", "In each step"],
  ],
};
