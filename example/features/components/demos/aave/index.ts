import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { AaveExample } from "./tray";

export const aave: Demo = {
  id: "aave",
  label: "Aave",
  component: AaveExample,
  steps: STEPS,
  details: [
    ["Steps", "3"],
    ["Footer", "Shared"],
    ["Keyboard", "None"],
  ],
};
