import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { FooterArrivesTray } from "./tray";

export const footerArrives: Demo = {
  id: "footer-arrives",
  label: "Footer Arrives",
  component: FooterArrivesTray,
  steps: STEPS,
  caption: "rows move you on until the footer comes in",
  details: [
    ["Steps", "4"],
    ["Footer", "Steps 3 and 4"],
    ["Without It", "Steps 1 and 2"],
  ],
};
