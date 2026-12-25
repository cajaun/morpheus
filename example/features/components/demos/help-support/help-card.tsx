import { Text, View } from "react-native";
import { type SFSymbol, SymbolView } from "expo-symbols";
import { trayDemoColors, trayDemoText } from "@/shared/theme/tokens";
import { PressableScale } from "@/shared/ui/pressable-scale";

export const HelpCard = ({
  label,
  description,
  icon,
  iconColor,
  onPress,
}: {
  label: string;
  description: string;
  icon: SFSymbol;
  iconColor: string;
  onPress: () => void;
}) => {
  return (
    <PressableScale
      onPress={onPress}
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 14,
        borderRadius: 24,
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
        <SymbolView name={icon} tintColor="#FFFFFF" size={22} weight="bold" />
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
