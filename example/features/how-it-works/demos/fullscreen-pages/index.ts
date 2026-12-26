import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { FullScreenPagesTray } from "./tray";

export const fullscreenPages: Demo = {
  id: "fullscreen-pages",
  label: "Fullscreen Pages",
  component: FullScreenPagesTray,
  steps: STEPS,
  caption: "three pages in full screen, then back to a tray",
  details: [
    ["Steps", "3"],
    ["Pages", "3 on step 2"],
    ["Tray on Top", "From the info button"],
  ],
};
