import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { AddPaymentMethodTray } from "./tray";

export const addPaymentMethod: Demo = {
  id: "add-payment-method",
  label: "Add Payment Method",
  component: AddPaymentMethodTray,
  steps: STEPS,
  details: [
    ["Steps", "7"],
    ["Footer", "None"],
    ["Keyboard", "Steps 6 and 7"],
  ],
};
