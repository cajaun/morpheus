import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { FooterComesAndGoesTray } from "./tray";

export const footerComesAndGoes: Demo = {
  id: "footer-comes-and-goes",
  label: "Footer Comes and Goes",
  component: FooterComesAndGoesTray,
  steps: STEPS,
  caption: "the footer skips a step and comes back",
  details: [
    ["Steps", "4"],
    ["Footer", "Steps 1, 2 and 4"],
    ["Without It", "Step 3"],
  ],
};
