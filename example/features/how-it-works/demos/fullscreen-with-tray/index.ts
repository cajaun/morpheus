import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { FullScreenWithTrayTray } from "./tray";

export const fullscreenWithTray: Demo = {
  id: "fullscreen-with-tray",
  label: "Fullscreen With a Tray",
  component: FullScreenWithTrayTray,
  steps: STEPS,
  caption: "a tray of its own opens over the page",
  details: [
    ["Steps", "2"],
    ["Full Screen", "Step 2"],
    ["Tray on Top", "Delivery speed"],
  ],
};
