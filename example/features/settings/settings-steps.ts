import type { SFSymbol } from "expo-symbols";
import type { ThemeMode } from "@/shared/preferences/store";

export const THEME_OPTIONS: readonly {
  value: ThemeMode;
  icon: SFSymbol;
  label: string;
}[] = [
  { value: "system", icon: "iphone", label: "System" },
  { value: "light", icon: "sun.max", label: "Light" },
  { value: "dark", icon: "moon", label: "Dark" },
];

export const APPEARANCE_INFO = [
  {
    title: "System",
    body: "The app follows your phone and switches between light and dark with it.",
  },
  {
    title: "Light and Dark",
    body: "You keep one theme, whatever your phone uses.",
  },
] as const;
