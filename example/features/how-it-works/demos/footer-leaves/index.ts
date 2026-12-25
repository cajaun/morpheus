import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { FooterLeavesTray } from "./tray";

export const footerLeaves: Demo = {
  id: "footer-leaves",
  label: "Footer Leaves",
  component: FooterLeavesTray,
  steps: STEPS,
  caption: "the footer stays for two steps, then goes",
  details: [
    ["Steps", "3"],
    ["Footer", "Steps 1 and 2"],
    ["Leaves", "With its content"],
  ],
};
