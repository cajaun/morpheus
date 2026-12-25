import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { WatchAddressTray } from "./tray";

export const watchAddress: Demo = {
  id: "watch-address",
  label: "Watch Address",
  component: WatchAddressTray,
  steps: STEPS,
  details: [
    ["Steps", "2"],
    ["Full Screen", "Some choices"],
    ["Keyboard", "Some choices"],
  ],
};
