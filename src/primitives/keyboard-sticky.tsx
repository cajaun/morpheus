import React from "react";
import { type StyleProp, View, type ViewStyle } from "react-native";
import { TrayKeyboardOffsetView } from "../core/visual-view/keyboard-sticky-region";
import { useTrayStepOptions } from "../runtime/tray-store-context";

export type TrayKeyboardStickyProps = {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
};

// keeps a fullscreen page's own bottom controls above the keyboard, a sheet already moves with the keyboard, so there it is a plain view
export const TrayKeyboardSticky: React.FC<TrayKeyboardStickyProps> = ({
  children,
  style,
}) => {
  // the step's own options, so content leaving with its step rides the keyboard down
  const { fullScreen, keyboardAware } = useTrayStepOptions();

  return fullScreen && keyboardAware ? (
    <TrayKeyboardOffsetView enabled style={style}>
      {children}
    </TrayKeyboardOffsetView>
  ) : (
    <View pointerEvents="box-none" style={style}>
      {children}
    </View>
  );
};

TrayKeyboardSticky.displayName = "TrayKeyboardSticky";
