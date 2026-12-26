import { useSyncExternalStore } from "react";
import { File, Paths } from "expo-file-system";

export type ThemeMode = "system" | "light" | "dark";

export type Preferences = {
  themeMode: ThemeMode;
  haptics: boolean;
  previews: boolean;
};

const DEFAULT_PREFERENCES: Preferences = {
  themeMode: "system",
  haptics: true,
  previews: true,
};

const preferencesFile = () => new File(Paths.document, "preferences.json");

const readPreferences = (): Preferences => {
  try {
    return {
      ...DEFAULT_PREFERENCES,
      ...JSON.parse(preferencesFile().textSync()),
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
};

const writePreferences = (preferences: Preferences) => {
  try {
    preferencesFile().write(JSON.stringify(preferences));
  } catch (error) {
    console.warn("Preferences were not saved", error);
  }
};

const listeners = new Set<() => void>();
let preferences = readPreferences();

export const getPreferences = () => preferences;

export const updatePreferences = (changes: Partial<Preferences>) => {
  preferences = { ...preferences, ...changes };
  writePreferences(preferences);
  listeners.forEach((listener) => listener());
};

export const resetPreferences = () => updatePreferences(DEFAULT_PREFERENCES);

const subscribe = (listener: () => void) => {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
};

export const usePreferences = () =>
  useSyncExternalStore(subscribe, getPreferences, getPreferences);
