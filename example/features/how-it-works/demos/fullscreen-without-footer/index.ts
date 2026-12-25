import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { FullScreenWithoutFooterTray } from "./tray";

export const fullscreenWithoutFooter: Demo = {
  id: "fullscreen-without-footer",
  label: "Fullscreen Without Footer",
  component: FullScreenWithoutFooterTray,
  steps: STEPS,
  caption: "picking a row takes you back to the tray",
  details: [
    ["Steps", "2"],
    ["Full Screen", "Step 2, scrolls"],
    ["Footer", "None"],
  ],
};
