import type { StyleProp, TextStyle } from "react-native";
import type { SharedValue } from "react-native-reanimated";

export type CleaveButtonAction = {
  label?: string;
  onPress?: () => void;
  backgroundColor?: string;
  textColor?: string;
  className?: string;
  textStyle?: StyleProp<TextStyle>;
};

export type CleaveButtonProps = {
  step?: number;
  totalSteps?: number;
  split?: boolean;
  splitProgress?: SharedValue<number> | number;
  width?: number;
  widthValue?: SharedValue<number>;
  primaryAction?: CleaveButtonAction;
  secondaryAction?: CleaveButtonAction;
  onFinish?: () => void;
  haptics?: boolean;
};

export type ResolvedAction = Required<
  Pick<CleaveButtonAction, "label" | "backgroundColor" | "textColor">
> &
  CleaveButtonAction;
