import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { PersistentFooterTray } from "./tray";

export const persistentFooter: Demo = {
  id: "persistent-footer",
  label: "Persistent Footer",
  component: PersistentFooterTray,
  steps: STEPS,
  caption: "one footer holds still while the height changes",
  details: [
    ["Steps", "3"],
    ["Footer", "On the root"],
    ["Buttons", "Split on step 2"],
  ],
};
