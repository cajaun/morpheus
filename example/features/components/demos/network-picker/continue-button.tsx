import { Text } from "react-native";
import { Tray, useTrayNavigation } from "react-native-morpheus";
import { trayDemoText } from "@/shared/theme/tokens";

export const CONTINUE_PURPLE = "#7B61FF";

const CONTINUE_PURPLE_DISABLED = "#DCD8FB";

export const ContinueButton = ({ disabled }: { disabled: boolean }) => {
  const { close } = useTrayNavigation();

  return (
    <Tray.PrimaryButton
      onPress={disabled ? undefined : close}
      style={{
        backgroundColor: disabled ? CONTINUE_PURPLE_DISABLED : CONTINUE_PURPLE,
      }}
    >
      <Text className="font-bold text-white" style={trayDemoText.Button}>
        Continue
      </Text>
    </Tray.PrimaryButton>
  );
};
