import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { FooterExitTray } from "./tray";

export const footerExit: Demo = {
  id: "footer-exit",
  label: "Footer Exit",
  component: FooterExitTray,
  steps: STEPS,
  caption: "the footer fades out with the step it belongs to",
  details: [
    ["Steps", "3"],
    ["Footer", "Steps 1 and 2"],
    ["Leaves", "With its content"],
  ],
};
