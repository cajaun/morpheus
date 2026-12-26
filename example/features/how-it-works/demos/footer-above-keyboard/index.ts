import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { FooterAboveKeyboardTray } from "./tray";

export const footerAboveKeyboard: Demo = {
  id: "footer-above-keyboard",
  label: "Footer Above Keyboard",
  component: FooterAboveKeyboardTray,
  steps: STEPS,
  caption: "one footer rides the keyboard up and down",
  details: [
    ["Steps", "5"],
    ["Footer", "On the root"],
    ["Keyboard", "Steps 3 and 5"],
  ],
};
