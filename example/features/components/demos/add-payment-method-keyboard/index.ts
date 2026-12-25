import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { AddPaymentMethodKeyboardTray } from "./tray";

export const addPaymentMethodKeyboard: Demo = {
  id: "add-payment-method-keyboard",
  label: "Add Payment Method Keyboard",
  component: AddPaymentMethodKeyboardTray,
  steps: STEPS,
  details: [
    ["Steps", "3"],
    ["Footer", "Steps 2 and 3"],
    ["Keyboard", "Steps 2 and 3"],
  ],
};
