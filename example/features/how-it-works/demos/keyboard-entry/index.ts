import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { KeyboardEntryTray } from "./tray";

export const keyboardEntry: Demo = {
  id: "keyboard-entry",
  label: "Keyboard Entry",
  component: KeyboardEntryTray,
  steps: STEPS,
  caption: "the tray and the keyboard rise together",
  details: [
    ["Steps", "2"],
    ["Keyboard", "Step 2"],
    ["Footer", "Step 2"],
  ],
};
