import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { NetworkPickerTray } from "./tray";

export const networkPicker: Demo = {
  id: "network-picker",
  label: "Network Picker",
  component: NetworkPickerTray,
  steps: STEPS,
  details: [
    ["Steps", "2"],
    ["Footer", "Step 2"],
    ["Keyboard", "Step 2"],
  ],
};
