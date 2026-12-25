import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { HelpSupportTray } from "./tray";

export const helpSupport: Demo = {
  id: "help-support",
  label: "Help Support",
  component: HelpSupportTray,
  steps: STEPS,
  details: [
    ["Steps", "5"],
    ["Footer", "Per step"],
    ["Keyboard", "Steps 3 and 5"],
  ],
};
