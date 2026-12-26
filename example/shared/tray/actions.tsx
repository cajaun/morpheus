import type { ReactNode } from "react";
import { Text } from "react-native";
import { Tray, useTrayNavigation } from "react-native-morpheus";
import { useTrayTheme } from "@/shared/tray/theme";
import { trayDemoText } from "@/shared/theme/tokens";

export const Action = ({
  label,
  onPress,
}: {
  label: string;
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
