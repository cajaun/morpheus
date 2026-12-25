import { Text, View } from "react-native";
import { type SFSymbol, SymbolView } from "expo-symbols";
import { trayDemoColors, trayDemoText } from "@/shared/theme/tokens";
import { PressableScale } from "@/shared/ui/pressable-scale";

export const AreaRow = ({
  label,
  icon,
  selected,
  onPress,
}: {
  label: string;
  icon: SFSymbol;
  selected: boolean;
  onPress: () => void;
}) => {
  return (
    <PressableScale
      onPress={onPress}
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        borderRadius: 18,
        backgroundColor: selected ? trayDemoColors.softSurface : "transparent",
        paddingHorizontal: 12,
        paddingVertical: 12,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
        }}
      >
        <SymbolView name={icon} tintColor="#B0B0B0" size={22} weight="medium" />
        <Text
          className="font-medium text-[#2C2C2C]"
          style={trayDemoText.Title2}
        >
          {label}
        </Text>
      </View>

      {selected ? (
        <View
          style={{
            width: 24,
            height: 24,
            borderRadius: 12,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: trayDemoColors.primaryAction,
          }}
        >
          <SymbolView
            name="checkmark"
            tintColor="#FFFFFF"
            size={14}
            weight="bold"
          />
        </View>
      ) : null}
    </PressableScale>
  );
};
