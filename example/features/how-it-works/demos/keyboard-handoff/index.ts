import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { KeyboardHandoffTray } from "./tray";

export const keyboardHandoff: Demo = {
  id: "keyboard-handoff",
  label: "Keyboard Handoff",
  component: KeyboardHandoffTray,
  steps: STEPS,
  caption: "the keyboard stays up from one field to the next",
  details: [
    ["Steps", "3"],
    ["Keyboard", "Steps 2 and 3"],
    ["Footer", "Every step"],
  ],
};
