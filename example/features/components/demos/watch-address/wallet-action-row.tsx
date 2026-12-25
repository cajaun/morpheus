import { Text, View } from "react-native";
import { type SFSymbol, SymbolView } from "expo-symbols";
import { TRAY_ITEM_RADIUS } from "react-native-morpheus/constants";
import { trayDemoColors, trayDemoText } from "@/shared/theme/tokens";
import { PressableScale } from "@/shared/ui/pressable-scale";

export const WalletActionRow = ({
  icon,
  iconColor,
  label,
  description,
  onPress,
}: {
  icon: SFSymbol;
  iconColor: string;
  label: string;
  description: string;
  onPress?: () => void;
}) => {
  return (
    <PressableScale
      onPress={onPress}
      style={{
        flexDirection: "row",
        justifyContent: "flex-start",
        gap: 14,
        borderRadius: TRAY_ITEM_RADIUS,
        backgroundColor: trayDemoColors.softSurface,
        paddingHorizontal: 16,
        paddingVertical: 18,
      }}
    >
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: 20,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: iconColor,
        }}
      >
        <SymbolView name={icon} tintColor="#FFFFFF" weight="semibold" />
      </View>

      <View style={{ flex: 1 }}>
        <Text
          className="font-semibold text-[#282828]"
          style={trayDemoText.Title2}
        >
          {label}
        </Text>

        <Text className="font-medium text-[#9FA4AA]" style={trayDemoText.Body}>
          {description}
        </Text>
      </View>
    </PressableScale>
  );
};
