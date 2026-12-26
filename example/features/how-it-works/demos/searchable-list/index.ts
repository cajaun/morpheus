import type { Demo } from "@/shared/demo/types";
import { STEPS } from "./skeleton";
import { SearchableListTray } from "./tray";

export const searchableList: Demo = {
  id: "searchable-list",
  label: "Searchable List",
  component: SearchableListTray,
  steps: STEPS,
  caption: "the list gets shorter to fit the keyboard",
  details: [
    ["Steps", "3"],
    ["Scrolls", "Step 2"],
    ["Keyboard", "When you search"],
  ],
};
