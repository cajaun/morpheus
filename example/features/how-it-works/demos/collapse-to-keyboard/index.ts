import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { CollapseToKeyboardTray } from "./tray";

export const collapseToKeyboard: Demo = {
  id: "collapse-to-keyboard",
  label: "Collapse to Keyboard",
  component: CollapseToKeyboardTray,
  steps: STEPS,
  caption: "a page shrinks to a tray as the keyboard rises",
  details: [
    ["Steps", "3"],
    ["Full Screen", "Step 2, with a tray on top"],
    ["Keyboard", "Step 3"],
  ],
};
