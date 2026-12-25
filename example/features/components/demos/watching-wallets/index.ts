import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { WatchingWalletsInfoTray } from "./tray";

export const watchingWallets: Demo = {
  id: "watching-wallets",
  label: "Watching Wallets",
  component: WatchingWalletsInfoTray,
  steps: STEPS,
  details: [
    ["Steps", "1"],
    ["Footer", "None"],
    ["Keyboard", "None"],
  ],
};
