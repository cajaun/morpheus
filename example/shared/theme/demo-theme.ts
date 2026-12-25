import { useColorScheme } from "react-native";

const lightTheme = {
  isDark: false,
  background: "#FFFFFF",
  panel: "#F8F8F8",
  catalogPanel: "#F7F7F7",
  primary: "#000000",
  secondary: "#989898",
  separator: "#D1D1D6",
  pressed: "rgba(120, 120, 128, 0.16)",
  chevron: "#8E8E93",
  accent: "#007AFF",
  tabPillSurface: "#FFFFFF",
  shadow: "#8E8E93",
  actionSurface: "#000000",
  actionForeground: "#FFFFFF",
  skeleton: {
    screen: "#F9F9F8",
    sheet: "#FFFFFF",
    card: "#F6F6F4",
    strong: "#CFCECA",
    soft: "#E9E9E7",
    keyboard: "#DCDDE1",
    ring: "rgba(0, 0, 0, 0.1)",
    backdrop: "rgba(0, 0, 0, 0.2)",
    touch: "rgba(255, 255, 255, 0.85)",
  },
};

export type DemoTheme = typeof lightTheme;

const darkTheme: DemoTheme = {
  isDark: true,
  background: "#000000",
  panel: "#1C1C1E",
  catalogPanel: "#1C1C1E",
  primary: "#F5F5F5",
  secondary: "#98989D",
  separator: "#3A3D44",
  pressed: "rgba(120, 120, 128, 0.16)",
  chevron: "#8E8E93",
  accent: "#007AFF",
  tabPillSurface: "#2C2C2E",
  shadow: "#000000",
  actionSurface: "#F5F5F5",
  actionForeground: "#000000",
  skeleton: {
    screen: "#1C1C1E",
    sheet: "#2C2C2E",
    card: "#363638",
    strong: "#5A5A5E",
    soft: "#424245",
    keyboard: "#1A1A1C",
    ring: "rgba(255, 255, 255, 0.16)",
    backdrop: "rgba(0, 0, 0, 0.45)",
    touch: "rgba(120, 120, 128, 0.75)",
  },
};

export const useDemoTheme = () =>
  useColorScheme() === "dark" ? darkTheme : lightTheme;
