import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { FullScreenWithPagesTray } from "./tray";

export const fullscreenWithPages: Demo = {
  id: "fullscreen-with-pages",
  label: "Fullscreen With Pages",
  component: FullScreenWithPagesTray,
  steps: STEPS,
  caption: "pages in full screen, then back to a tray",
  details: [
    ["Steps", "3"],
    ["Pages", "3 on step 2"],
    ["Tray on Top", "From the info button"],
  ],
};
