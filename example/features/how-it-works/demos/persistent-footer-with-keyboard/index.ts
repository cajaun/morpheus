import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { PersistentFooterWithKeyboardTray } from "./tray";

export const persistentFooterWithKeyboard: Demo = {
  id: "persistent-footer-with-keyboard",
  label: "Persistent Footer With Keyboard",
  component: PersistentFooterWithKeyboardTray,
  steps: STEPS,
  caption: "one footer rides the keyboard up and down",
  details: [
    ["Steps", "5"],
    ["Footer", "On the root"],
    ["Keyboard", "Steps 3 and 5"],
  ],
};
