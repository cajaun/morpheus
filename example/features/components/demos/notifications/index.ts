import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { NotificationsTray } from "./tray";

export const notifications: Demo = {
  id: "notifications",
  label: "Notifications",
  component: NotificationsTray,
  steps: STEPS,
  details: [
    ["Steps", "1"],
    ["Footer", "None"],
    ["Keyboard", "None"],
  ],
};
