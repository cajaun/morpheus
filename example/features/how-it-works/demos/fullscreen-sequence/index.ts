import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { FullScreenSequenceTray } from "./tray";

export const fullscreenSequence: Demo = {
  id: "fullscreen-sequence",
  label: "Fullscreen Sequence",
  component: FullScreenSequenceTray,
  steps: STEPS,
  caption: "two pages crossfade, then a tray sums them up",
  details: [
    ["Steps", "3"],
    ["Pages", "2 on step 2"],
    ["Tray on Top", "From the info button"],
  ],
};
