import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { ChangingKeyboardsTray } from "./tray";

export const changingKeyboards: Demo = {
  id: "changing-keyboards",
  label: "Changing Keyboards",
  component: ChangingKeyboardsTray,
  steps: STEPS,
  caption: "the tray follows keyboards of different heights",
  details: [
    ["Steps", "5"],
    ["Keyboard", "Steps 2, 3 and 4"],
    ["Types", "Text, numbers, email"],
  ],
};
