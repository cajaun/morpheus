import type { Demo } from "@/shared/demo/types";
import { RemoveWalletWarningTray } from "./tray";

export const removeWallet: Demo = {
  id: "remove-wallet",
  label: "Remove Wallet",
  component: RemoveWalletWarningTray,
  steps: [],
  details: [],
  scene: "bare",
};
