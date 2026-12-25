import type { DemoGroup } from "@/shared/demo/types";
import { expandFromTrigger } from "./demos/expand-from-trigger";
import { footerArrives } from "./demos/footer-arrives";
import { footerComesAndGoes } from "./demos/footer-comes-and-goes";
import { footerLeaves } from "./demos/footer-leaves";
import { fullscreenKeyboardToStep } from "./demos/fullscreen-keyboard-to-step";
import { fullscreenScrollable } from "./demos/fullscreen-scrollable";
import { fullscreenToKeyboard } from "./demos/fullscreen-to-keyboard";
import { fullscreenWithExpandingTray } from "./demos/fullscreen-with-expanding-tray";
import { fullscreenWithFooter } from "./demos/fullscreen-with-footer";
import { fullscreenWithPages } from "./demos/fullscreen-with-pages";
import { fullscreenWithTray } from "./demos/fullscreen-with-tray";
import { fullscreenWithoutFooter } from "./demos/fullscreen-without-footer";
import { headerActions } from "./demos/header-actions";
import { keyboardToKeyboard } from "./demos/keyboard-to-keyboard";
import { persistentFooter } from "./demos/persistent-footer";
import { persistentFooterWithKeyboard } from "./demos/persistent-footer-with-keyboard";
import { scrollable } from "./demos/scrollable";
import { scrollableWithFooter } from "./demos/scrollable-with-footer";
import { scrollableWithSearch } from "./demos/scrollable-with-search";
import { stepToFullscreenKeyboard } from "./demos/step-to-fullscreen-keyboard";
import { stepToKeyboard } from "./demos/step-to-keyboard";
import { stepsFullscreenKeyboard } from "./demos/steps-fullscreen-keyboard";

// a new demo needs a folder in demos and a line here
export const howItWorks: DemoGroup = {
  id: "how-it-works",
  label: "How it works",
  demos: [
    persistentFooter,
    footerLeaves,
    footerArrives,
    footerComesAndGoes,
    headerActions,
    expandFromTrigger,
    fullscreenWithFooter,
    fullscreenWithoutFooter,
    stepToKeyboard,
    keyboardToKeyboard,
    fullscreenToKeyboard,
    stepToFullscreenKeyboard,
    fullscreenKeyboardToStep,
    stepsFullscreenKeyboard,
    fullscreenWithPages,
    fullscreenWithTray,
    fullscreenWithExpandingTray,
    persistentFooterWithKeyboard,
    scrollable,
    scrollableWithFooter,
    scrollableWithSearch,
    fullscreenScrollable,
  ],
};
