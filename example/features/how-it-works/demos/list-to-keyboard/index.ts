import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { ListToKeyboardTray } from "./tray";

export const listToKeyboard: Demo = {
  id: "list-to-keyboard",
  label: "List to Keyboard",
  component: ListToKeyboardTray,
  steps: STEPS,
  caption: "a searchable list hands over to the keyboard",
  details: [
    ["Steps", "4"],
    ["Scrolls", "Step 2, with a search"],
    ["Keyboard", "Steps 2 and 3"],
  ],
};
