import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { CollapseWhileTypingTray } from "./tray";

export const collapseWhileTyping: Demo = {
  id: "collapse-while-typing",
  label: "Collapse While Typing",
  component: CollapseWhileTypingTray,
  steps: STEPS,
  caption: "the last page shrinks to a tray, the keyboard stays up",
  details: [
    ["Steps", "3"],
    ["Pages", "3 on step 2"],
    ["Keyboard", "Pages 1 and 3, step 3"],
  ],
};
