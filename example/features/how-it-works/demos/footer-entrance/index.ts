import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { FooterEntranceTray } from "./tray";

export const footerEntrance: Demo = {
  id: "footer-entrance",
  label: "Footer Entrance",
  component: FooterEntranceTray,
  steps: STEPS,
  caption: "the footer fades in with the step that brings it",
  details: [
    ["Steps", "4"],
    ["Footer", "Steps 3 and 4"],
    ["Arrives", "With its content"],
  ],
};
