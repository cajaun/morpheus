import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { ScrollableListTray } from "./tray";

export const scrollableList: Demo = {
  id: "scrollable-list",
  label: "Scrollable List",
  component: ScrollableListTray,
  steps: STEPS,
  caption: "the tray stops growing and the list scrolls",
  details: [
    ["Steps", "2"],
    ["Height", "Up to the limit"],
    ["Footer", "None"],
  ],
};
