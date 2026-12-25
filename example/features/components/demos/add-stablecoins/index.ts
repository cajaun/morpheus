import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { AddStablecoinsTray } from "./tray";

export const addStablecoins: Demo = {
  id: "add-stablecoins",
  label: "Add Stablecoins",
  component: AddStablecoinsTray,
  steps: STEPS,
  details: [
    ["Steps", "1"],
    ["Footer", "Step 1"],
    ["Keyboard", "None"],
  ],
};
