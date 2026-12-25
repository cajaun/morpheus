import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { FullScreenKeyboardFooterTray } from "./tray";

export const createWallet: Demo = {
  id: "create-wallet",
  label: "Create Wallet",
  component: FullScreenKeyboardFooterTray,
  steps: STEPS,
  details: [
    ["Steps", "4"],
    ["Full Screen", "Step 3"],
    ["Keyboard", "Step 3"],
  ],
};
