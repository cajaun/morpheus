import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { FooterStepsTray } from "./tray";

export const footerSteps: Demo = {
  id: "footer-steps",
  label: "Footer Steps",
  component: FooterStepsTray,
  steps: STEPS,
  caption: "the footer holds still while the content changes",
  details: [
    ["Steps", "4"],
    ["Footer", "Steps 1 to 3"],
    ["Height", "Changes"],
  ],
};
