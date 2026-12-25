import { Text } from "react-native";
import { Tray, useTrayNavigation } from "react-native-morpheus";
import { trayDemoColors, trayDemoText } from "@/shared/theme/tokens";

type PrimaryButtonProps = {
  label: string;
  onPress?: () => void;
  disabled?: boolean;
  backgroundColor?: string;
  textColor?: string;
};

export const PrimaryButton = ({
  label,
  onPress,
  disabled = false,
  backgroundColor = trayDemoColors.primaryAction,
  textColor = trayDemoColors.white,
}: PrimaryButtonProps) => (
  <Tray.PrimaryButton
    onPress={disabled ? undefined : onPress}
    style={{
      backgroundColor: disabled
        ? trayDemoColors.primaryActionDisabled
        : backgroundColor,
    }}
  >
    <Text
      className="font-bold"
      style={[trayDemoText.Button, { color: textColor }]}
    >
      {label}
    </Text>
  </Tray.PrimaryButton>
);

// a primary button that moves the tray it sits in
export const StepButton = ({
  action = "next",
  ...props
}: Omit<PrimaryButtonProps, "onPress"> & { action?: "next" | "close" }) => {
  const navigation = useTrayNavigation();

  return <PrimaryButton {...props} onPress={navigation[action]} />;
};
