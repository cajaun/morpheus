import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { FullScreenFooterTray } from "./tray";

export const fullscreenFooter: Demo = {
  id: "fullscreen-footer",
  label: "Fullscreen Footer",
  component: FullScreenFooterTray,
  steps: STEPS,
  caption: "the footer follows the tray into a page and back",
  details: [
    ["Steps", "3"],
    ["Full Screen", "Step 2, scrolls"],
    ["Footer", "Every step"],
  ],
};
