import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { FullScreenEditorTray } from "./tray";

export const fullscreenEditor: Demo = {
  id: "fullscreen-editor",
  label: "Fullscreen Editor",
  component: FullScreenEditorTray,
  steps: STEPS,
  caption: "the keyboard comes and goes between pages",
  details: [
    ["Steps", "3"],
    ["Pages", "3 on step 2"],
    ["Keyboard", "Pages 1 and 3"],
  ],
};
