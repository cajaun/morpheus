import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { OnboardingExample } from "./tray";

export const onboarding: Demo = {
  id: "onboarding",
  label: "Onboarding",
  component: OnboardingExample,
  steps: STEPS,
  details: [
    ["Steps", "4"],
    ["Full Screen", "Step 3"],
    ["Footer", "Shared"],
  ],
};
