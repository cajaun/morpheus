import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { ChangeAvatarTray } from "./tray";

export const changeAvatar: Demo = {
  id: "change-avatar",
  label: "Change Avatar",
  component: ChangeAvatarTray,
  steps: STEPS,
  details: [
    ["Steps", "2"],
    ["Footer", "None"],
    ["Keyboard", "None"],
  ],
};
