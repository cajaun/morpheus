import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { FullScreenWithFooterTray } from "./tray";

export const fullscreenWithFooter: Demo = {
  id: "fullscreen-with-footer",
  label: "Fullscreen With Footer",
  component: FullScreenWithFooterTray,
  steps: STEPS,
  caption: "the footer follows the tray into full screen",
  details: [
    ["Steps", "2"],
    ["Full Screen", "Step 2, scrolls"],
    ["Footer", "Both steps"],
  ],
};
