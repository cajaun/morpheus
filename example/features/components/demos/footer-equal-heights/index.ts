import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { FooterEqualHeightsTray } from "./tray";

export const footerEqualHeights: Demo = {
  id: "footer-equal-heights",
  label: "Footer Equal Heights",
  component: FooterEqualHeightsTray,
  steps: STEPS,
  caption: "equal steps swap without the tray moving",
  details: [
    ["Steps", "3"],
    ["Footer", "Steps 1 and 2"],
    ["Height", "Same for 1 and 2"],
  ],
};
