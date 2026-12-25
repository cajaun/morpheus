import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { ScrollableWithSearchTray } from "./tray";

export const scrollableWithSearch: Demo = {
  id: "scrollable-with-search",
  label: "Scrollable With Search",
  component: ScrollableWithSearchTray,
  steps: STEPS,
  caption: "the list gets shorter to fit the keyboard",
  details: [
    ["Steps", "2"],
    ["Scrolls", "Step 2"],
    ["Keyboard", "When you search"],
  ],
};
