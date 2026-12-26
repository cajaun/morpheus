import { Uniwind } from "uniwind";
import { coverThemeChange } from "@/modules/theme-fade";
import {
  getPreferences,
  resetPreferences,
  type ThemeMode,
  updatePreferences,
} from "./store";

export const applySavedTheme = () =>
  Uniwind.setTheme(getPreferences().themeMode);

export const chooseThemeMode = async (themeMode: ThemeMode) => {
  await coverThemeChange();
  updatePreferences({ themeMode });
  applySavedTheme();
};

export const restoreDefaults = async () => {
  await coverThemeChange();
  resetPreferences();
  applySavedTheme();
};
