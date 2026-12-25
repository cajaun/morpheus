import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { ScrollableWithFooterTray } from "./tray";

export const scrollableWithFooter: Demo = {
  id: "scrollable-with-footer",
  label: "Scrollable With Footer",
  component: ScrollableWithFooterTray,
  steps: STEPS,
  caption: "the list fades out under the footer",
  details: [
    ["Steps", "2"],
    ["Scrolls", "Step 2"],
    ["Footer", "Step 2"],
  ],
};
