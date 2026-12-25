import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { KeyboardToKeyboardTray } from "./tray";

export const keyboardToKeyboard: Demo = {
  id: "keyboard-to-keyboard",
  label: "Keyboard to Keyboard",
  component: KeyboardToKeyboardTray,
  steps: STEPS,
  caption: "the keyboard stays up between typing steps",
  details: [
    ["Steps", "3"],
    ["Keyboard", "Steps 2 and 3"],
    ["Footer", "Steps 2 and 3"],
  ],
};
