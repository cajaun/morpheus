import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { FullScreenWithExpandingTray } from "./tray";

export const fullscreenWithExpandingTray: Demo = {
  id: "fullscreen-with-expanding-tray",
  label: "Fullscreen With Expanding Tray",
  component: FullScreenWithExpandingTray,
  steps: STEPS,
  caption: "a tray grows out of the page's own footer",
  details: [
    ["Steps", "2"],
    ["Full Screen", "Step 2"],
    ["Tray on Top", "From the footer"],
  ],
};
