import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { FullScreenInputPageTray } from "./tray";

export const fullscreenInputPage: Demo = {
  id: "fullscreen-input-page",
  label: "Fullscreen Input Page",
  component: FullScreenInputPageTray,
  steps: STEPS,
  caption: "the keyboard leaves with the page that needed it",
  details: [
    ["Steps", "3"],
    ["Pages", "2 on step 2"],
    ["Keyboard", "Page 1"],
  ],
};
