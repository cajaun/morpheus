import { Platform, useColorScheme, View } from "react-native";
import { isLiquidGlassAvailable } from "expo-glass-effect";
import { Stack } from "expo-router";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { TrayProvider } from "react-native-morpheus";
import { enableFreeze } from "react-native-screens";
import { applySavedTheme } from "@/shared/preferences/theme-mode";
import "../global.css";

enableFreeze(true);
applySavedTheme();

export default function RootLayout() {
  const isDark = useColorScheme() === "dark";
  const isLiquidGlass = isLiquidGlassAvailable();
  const backgroundColor = isDark ? "#000000" : "#FFFFFF";

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <KeyboardProvider>
        <TrayProvider>
          <View style={{ flex: 1, backgroundColor }}>
            <Stack
              screenOptions={{
                headerTitleAlign: "center",
                headerTransparent: true,
                headerBlurEffect: isLiquidGlass
                  ? undefined
                  : isDark
                    ? "dark"
                    : "light",
                headerTintColor: isDark ? "#F5F5F5" : "#111318",
                headerTitleStyle: { fontWeight: "600" },
                headerStyle: {
                  backgroundColor: Platform.select({
                    ios: undefined,
                    android: backgroundColor,
                  }),
                },
                headerBackButtonDisplayMode: "generic",
                gestureEnabled: true,
                gestureDirection: "horizontal",
                fullScreenGestureEnabled: !isLiquidGlass,
                freezeOnBlur: true,
                contentStyle: { backgroundColor },
              }}
            >
              <Stack.Screen name="index" />
              <Stack.Screen name="demo/[demo]" />
            </Stack>
          </View>
        </TrayProvider>
      </KeyboardProvider>
    </GestureHandlerRootView>
  );
}
