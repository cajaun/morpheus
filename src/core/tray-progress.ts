import { useTrayMorphProgress } from "./tray-morph-progress";
import { useTrayOriginProgress } from "./tray-origin-progress";

// the shell's two progress values run on separate clocks
export const useTrayProgress = () => ({
  morph: useTrayMorphProgress(),
  origin: useTrayOriginProgress(),
});
