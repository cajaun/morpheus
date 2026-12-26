import React from "react";
import { StyleSheet } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import { useTrayKeyboard } from "./input/use-tray-keyboard";
import { PresentedTray } from "./presenter/presented-tray";
import { TrayBackgroundScaleProvider } from "../runtime/tray-background-scale";
import { TrayStoreProvider } from "../runtime/tray-context";
import { TrayPresenter } from "../runtime/tray-presenter";
import { useTrayFocusManager } from "../runtime/use-tray-focus-manager";
import { useTrayRuntime } from "../runtime/use-tray-runtime";

// the app root owns keyboard provider so every keyboard consumer shares one native context and clock
export const TrayProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { dismissKeyboard, anticipateKeyboard, isKeyboardVisible } = useTrayKeyboard();
  const { registerFocusable, dismissFocusedInputs } =
    useTrayFocusManager(dismissKeyboard);
  const runtime = useTrayRuntime({
    anticipateKeyboard,
    isKeyboardVisible,
    dismissFocusedInputs,
    registerFocusable,
  });
  const backgroundScale = useSharedValue(1);
  const backgroundStyle = useAnimatedStyle(() => ({
    // fullscreen steps scale the app behind the tray through this value
    transform: [{ scale: backgroundScale.value }],
  }));

  return (
    <TrayStoreProvider value={runtime}>
      <TrayBackgroundScaleProvider value={backgroundScale}>
        <Animated.View style={[styles.background, backgroundStyle]}>
          {children}
        </Animated.View>

        {/* the presenter sits outside the scaled background so trays keep exact geometry */}
        <TrayPresenter renderHost={PresentedTray} />
      </TrayBackgroundScaleProvider>
    </TrayStoreProvider>
  );
};

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },
});
