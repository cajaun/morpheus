import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { FullScreenScrollableTray } from "./tray";

export const fullscreenScrollable: Demo = {
  id: "fullscreen-scrollable",
  label: "Fullscreen Scrollable",
  component: FullScreenScrollableTray,
  steps: STEPS,
  caption: "a long page scrolls above its footer",
  details: [
    ["Steps", "2"],
    ["Scrolls", "Step 2"],
    ["Footer", "Both steps"],
  ],
};
