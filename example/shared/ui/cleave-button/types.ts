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
  // the step drives the split on the tray's morph clock, a split on every step but the first and last
  step?: number;
  totalSteps?: number;
  // overrides the step rule
  split?: boolean;
  // drives the split from another clock instead, such as the origin progress of a tray opening from its trigger
  splitProgress?: SharedValue<number> | number;
  // the row width at rest
  width?: number;
  // a live row width, for a row whose container resizes on the UI thread such as a footer morphing out of its trigger
  widthValue?: SharedValue<number>;
  primaryAction?: CleaveButtonAction;
  secondaryAction?: CleaveButtonAction;
  // called instead of the primary action on the last step
  onFinish?: () => void;
  haptics?: boolean;
};

export type ResolvedAction = Required<
  Pick<CleaveButtonAction, "label" | "backgroundColor" | "textColor">
> &
  CleaveButtonAction;
