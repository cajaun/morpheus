import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { ScrollableTray } from "./tray";

export const scrollable: Demo = {
  id: "scrollable",
  label: "Scrollable",
  component: ScrollableTray,
  steps: STEPS,
  caption: "the tray stops growing and the list scrolls",
  details: [
    ["Steps", "1"],
    ["Height", "Up to the limit"],
    ["Footer", "None"],
  ],
};
