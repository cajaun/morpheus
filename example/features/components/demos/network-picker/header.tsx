import { Text } from "react-native";
import { Tray, useTrayNavigation } from "react-native-morpheus";
import { HeaderIconButton } from "@/features/components/kit/step-header";
import { trayDemoText } from "@/shared/theme/tokens";

// the first step closes from its leading button, later steps go back
export const NetworkHeader = ({
  title,
  leading,
}: {
  title: string;
  leading: "close" | "back";
}) => {
  const { back, close } = useTrayNavigation();

  return (
    <Tray.Header withSeparator>
      <Tray.HeaderRow
        left={
          <HeaderIconButton
            icon="chevron.left"
            onPress={leading === "back" ? back : close}
          />
        }
      >
        <Text className="font-bold" style={trayDemoText.Title1}>
          {title}
        </Text>
      </Tray.HeaderRow>
    </Tray.Header>
  );
};
