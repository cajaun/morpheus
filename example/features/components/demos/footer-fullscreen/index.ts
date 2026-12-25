import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { FooterFullScreenTray } from "./tray";

export const footerFullscreen: Demo = {
  id: "footer-fullscreen",
  label: "Footer Fullscreen",
  component: FooterFullScreenTray,
  steps: STEPS,
  caption: "the footer follows the tray into full screen",
  details: [
    ["Steps", "3"],
    ["Footer", "Steps 1 and 2"],
    ["Full Screen", "Steps 2 and 3"],
  ],
};
