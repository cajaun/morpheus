import React from "react";
import { StyleProp, View, ViewStyle } from "react-native";

// with content leaves the way an entering footer arrives and in place fades it where it is
export type TrayFooterExit = "inPlace" | "withContent";

export type TrayFooterProps = {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  className?: string;
  // a different id marks a different footer that enters and leaves with its step
  id?: string;
  // a fullscreen step's footer defaults to in place and any other to with content
  exit?: TrayFooterExit;
};

// the shell renders footers on their own layer
export const TrayFooter: React.FC<TrayFooterProps> = ({
  children,
  style,
  className,
}) => {
  return (
    <View className={className} style={[{ width: "100%", alignItems: "center" }, style]}>
      {children}
    </View>
  );
};

TrayFooter.displayName = "TrayFooter";
