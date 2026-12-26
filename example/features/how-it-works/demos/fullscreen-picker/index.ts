import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { FullScreenPickerTray } from "./tray";

export const fullscreenPicker: Demo = {
  id: "fullscreen-picker",
  label: "Fullscreen Picker",
  component: FullScreenPickerTray,
  steps: STEPS,
  caption: "picking a row moves you to the next page",
  details: [
    ["Steps", "3"],
    ["Pages", "2 on step 2"],
    ["Tray on Top", "From the info button"],
  ],
};
