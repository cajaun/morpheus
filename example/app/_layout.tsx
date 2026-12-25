import { Platform, useColorScheme, View } from "react-native";
import { useFonts } from "expo-font";
import { isLiquidGlassAvailable } from "expo-glass-effect";
import { Stack } from "expo-router";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { TrayProvider } from "react-native-morpheus";
import { enableFreeze } from "react-native-screens";
import "../global.css";

// a covered screen stays out of reconciliation while the next one mounts
enableFreeze(true);

export default function RootLayout() {
  const isDark = useColorScheme() === "dark";
  const isLiquidGlass = isLiquidGlassAvailable();
  const [loaded, error] = useFonts({
    "Sf-bold": require("../assets/fonts/SF-Pro-Rounded-Bold.otf"),
    "Sf-semibold": require("../assets/fonts/SF-Pro-Rounded-Semibold.otf"),
    "Sf-medium": require("../assets/fonts/SF-Pro-Rounded-Medium.otf"),
  });

  // a font that fails to load falls back to the system font
  if (!loaded && !error) {
    return null;
  }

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
                headerTitleStyle: { fontFamily: "Sf-semibold" },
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
