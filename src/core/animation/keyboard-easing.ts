import {
  TRAY_KEYBOARD_CURVE_DURATION,
  TRAY_KEYBOARD_CURVE_FREQUENCY,
} from "../constants";

// a critically damped spring's travel after `seconds`
const springTravel = (seconds: number) => {
  "worklet";

  const phase = TRAY_KEYBOARD_CURVE_FREQUENCY * seconds;

  return 1 - (1 + phase) * Math.exp(-phase);
};

// the iOS keyboard's curve as a timing easing, scaled to land exactly on 1 at the end of its duration
export const trayKeyboardEasing = (progress: number) => {
  "worklet";

  const duration = TRAY_KEYBOARD_CURVE_DURATION / 1000;

  return springTravel(progress * duration) / springTravel(duration);
};
