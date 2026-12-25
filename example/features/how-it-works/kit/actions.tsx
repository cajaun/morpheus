import type { ReactNode } from "react";
import { Text } from "react-native";
import { Tray, useTrayNavigation } from "react-native-morpheus";
import { useTrayTheme } from "@/features/how-it-works/theme";
import { trayDemoText } from "@/shared/theme/tokens";

// always ready to press, a step you can skip says so in its label
export const Action = ({
  label,
  onPress,
}: {
  label: string;
  // moves to the next step when left out
  onPress?: () => void;
}) => {
  const theme = useTrayTheme();
  const { next } = useTrayNavigation();

  return (
    <Tray.PrimaryButton
      onPress={onPress ?? next}
      style={{ backgroundColor: theme.action }}
    >
      <ActionLabel>{label}</ActionLabel>
    </Tray.PrimaryButton>
  );
};

export const ActionLabel = ({ children }: { children: ReactNode }) => (
  <Text
    className="font-bold"
    style={[trayDemoText.Button, { color: useTrayTheme().onAction }]}
  >
    {children}
  </Text>
);

export const FinishAction = ({ label }: { label: string }) => {
  const { close } = useTrayNavigation();

  return <Action label={label} onPress={close} />;
};
