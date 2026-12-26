import { useMemo } from "react";
import { useColorScheme } from "react-native";

const light = {
  isDark: false,
  sheet: "#FFFFFF",
  surface: "#F5F5F5",
  button: "#F5F5F5",
  line: "#E8E8E8",
  control: "#D6D6D6",
  text: "#000000",
  caret: "#000000",
  multilineCaret: "#010101",
  muted: "#737378",
  placeholder: "#A8A8A8",
  error: "#FF182B",
  action: "#000000",
  onAction: "#FFFFFF",
};

export type TrayTheme = typeof light;

const dark: TrayTheme = {
  isDark: true,
  sheet: "#1C1C1C",
  surface: "#292929",
  button: "#323232",
  line: "#3D3D3D",
  control: "#525252",
  text: "#FFFFFF",
  caret: "#FFFFFF",
  multilineCaret: "#FEFEFE",
  muted: "#9A9A9A",
  placeholder: "#6B6B6B",
  error: "#FF453A",
  action: "#FFFFFF",
  onAction: "#000000",
};

export const useTrayTheme = () => (useColorScheme() === "dark" ? dark : light);

export const useTrayStepOptions = () => {
  const theme = useTrayTheme();

  return useMemo(
    () => ({
      className: theme.isDark ? "bg-[#1C1C1C]" : "bg-white",
      footerStyle: { backgroundColor: theme.sheet },
    }),
    [theme],
  );
};

export const FULL_SCREEN = {
  fullScreen: true,
  fullScreenSafeAreaTop: true,
  fullScreenDraggable: false,
  fullScreenCloseBehavior: "returnToShell",
} as const;

export const KEYBOARD = { keyboardAware: true } as const;

export const KEYBOARD_ON_FOCUS = { keyboardAware: "onFocus" } as const;

export const FULL_SCREEN_KEYBOARD = { ...FULL_SCREEN, ...KEYBOARD } as const;
