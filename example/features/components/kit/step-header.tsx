import { Text } from "react-native";
import { SymbolView } from "expo-symbols";
import { Tray, useTrayNavigation } from "react-native-morpheus";
import { TRAY_HEADER_CLOSE_ICON_SIZE } from "react-native-morpheus/constants";
import { trayDemoText } from "@/shared/theme/tokens";

const ICON_WEIGHT = { "chevron.left": "semibold", xmark: "bold" } as const;

export const HeaderIconButton = ({
  icon,
  onPress,
  color = "#787878",
}: {
  icon: keyof typeof ICON_WEIGHT;
  onPress: () => void;
  color?: string;
}) => (
  <Tray.HeaderButton onPress={onPress}>
    <SymbolView
      name={icon}
      type="palette"
      tintColor={color}
      size={TRAY_HEADER_CLOSE_ICON_SIZE}
      weight={ICON_WEIGHT[icon]}
    />
  </Tray.HeaderButton>
);

// a first step closes from the right, later steps go back from the left
export const StepHeader = ({
  title,
  back: showsBack = false,
  onClose,
  iconColor,
  weight = "font-semibold",
}: {
  title: string;
  back?: boolean;
  // what the close button does, it closes the tray when left out
  onClose?: () => void;
  iconColor?: string;
  weight?: "font-medium" | "font-semibold";
}) => {
  const { back, close } = useTrayNavigation();

  return (
    <Tray.Header withSeparator>
      <Tray.HeaderRow
        left={
          showsBack ? (
            <HeaderIconButton
              icon="chevron.left"
              color={iconColor}
              onPress={back}
            />
          ) : undefined
        }
        right={
          showsBack ? undefined : (
            <HeaderIconButton
              icon="xmark"
              color={iconColor}
              onPress={onClose ?? close}
            />
          )
        }
      >
        <Text className={`${weight} text-black`} style={trayDemoText.Title1}>
          {title}
        </Text>
      </Tray.HeaderRow>
    </Tray.Header>
  );
};
