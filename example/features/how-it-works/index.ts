import type { DemoGroup } from "@/shared/demo/types";
import { changingKeyboards } from "./demos/changing-keyboards";
import { collapseToKeyboard } from "./demos/collapse-to-keyboard";
import { collapseWhileTyping } from "./demos/collapse-while-typing";
import { conditionalFooter } from "./demos/conditional-footer";
import { expandFromTrigger } from "./demos/expand-from-trigger";
import { expandingNestedTray } from "./demos/expanding-nested-tray";
import { footerAboveKeyboard } from "./demos/footer-above-keyboard";
import { footerEntrance } from "./demos/footer-entrance";
import { footerExit } from "./demos/footer-exit";
import { fullscreenEditor } from "./demos/fullscreen-editor";
import { fullscreenFooter } from "./demos/fullscreen-footer";
import { fullscreenInputPage } from "./demos/fullscreen-input-page";
import { fullscreenList } from "./demos/fullscreen-list";
import { fullscreenPages } from "./demos/fullscreen-pages";
import { fullscreenPicker } from "./demos/fullscreen-picker";
import { fullscreenSequence } from "./demos/fullscreen-sequence";
import { headerActions } from "./demos/header-actions";
import { keyboardEntry } from "./demos/keyboard-entry";
import { keyboardHandoff } from "./demos/keyboard-handoff";
import { listToKeyboard } from "./demos/list-to-keyboard";
import { mixedSteps } from "./demos/mixed-steps";
import { multiSelectList } from "./demos/multi-select-list";
import { nestedTray } from "./demos/nested-tray";
import { persistentFooter } from "./demos/persistent-footer";
import { scrollableForm } from "./demos/scrollable-form";
import { scrollableList } from "./demos/scrollable-list";
import { searchableList } from "./demos/searchable-list";

// one tab each, a new demo needs a folder in demos and a line in the group it is about
export const howItWorks: readonly DemoGroup[] = [
  {
    id: "footer",
    label: "Footer",
    demos: [persistentFooter, footerExit, footerEntrance, conditionalFooter],
  },
  {
    id: "fullscreen",
    label: "Fullscreen",
    demos: [
      fullscreenFooter,
      fullscreenPicker,
      fullscreenList,
      fullscreenPages,
      fullscreenSequence,
      nestedTray,
      expandingNestedTray,
    ],
  },
  {
    id: "keyboard",
    label: "Keyboard",
    demos: [
      keyboardEntry,
      keyboardHandoff,
      changingKeyboards,
      footerAboveKeyboard,
      scrollableForm,
      listToKeyboard,
      collapseToKeyboard,
      collapseWhileTyping,
      fullscreenEditor,
      fullscreenInputPage,
      mixedSteps,
    ],
  },
  {
    id: "scroll",
    label: "Scroll",
    demos: [scrollableList, multiSelectList, searchableList],
  },
  {
    id: "more",
    label: "More",
    demos: [expandFromTrigger, headerActions],
  },
];
