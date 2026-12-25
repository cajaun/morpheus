import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { CountryCodeTray } from "./tray";

export const countryCode: Demo = {
  id: "country-code",
  label: "Country Code",
  component: CountryCodeTray,
  steps: STEPS,
  details: [
    ["Steps", "4"],
    ["Keyboard", "Step 2"],
    ["Slides In", "Steps 3 and 4"],
  ],
};
