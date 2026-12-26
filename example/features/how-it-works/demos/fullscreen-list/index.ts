import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { FullScreenListTray } from "./tray";

export const fullscreenList: Demo = {
  id: "fullscreen-list",
  label: "Fullscreen List",
  component: FullScreenListTray,
  steps: STEPS,
  caption: "a long list scrolls on under the footer",
  details: [
    ["Steps", "3"],
    ["Full Screen", "Step 2, scrolls"],
    ["Footer", "Every step"],
  ],
};
