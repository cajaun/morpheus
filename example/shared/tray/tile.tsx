import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { type SFSymbol, SymbolView } from "expo-symbols";
import { trayDemoText } from "@/shared/theme/tokens";
import { useTrayTheme } from "@/shared/tray/theme";
import { PressableScale } from "@/shared/ui/pressable-scale";

export const TileRow = ({ children }: { children: ReactNode }) => (
  <View style={{ flexDirection: "row", gap: 12 }}>{children}</View>
);

export const OutlinedTile = ({
  icon,
  iconSize = 38,
  label,
  onPress,
  selected = false,
}: {
  icon: SFSymbol;
  iconSize?: number;
  label: string;
  onPress: () => void;
  selected?: boolean;
}) => {
  const theme = useTrayTheme();

  return (
    <PressableScale
      onPress={onPress}
      style={{
        alignItems: "center",
        backgroundColor: selected ? theme.surface : theme.sheet,
        borderColor: theme.surface,
        borderCurve: "continuous",
        borderRadius: 24,
        borderWidth: 2,
        flex: 1,
        gap: 10,
        justifyContent: "center",
        minHeight: 120,
        paddingHorizontal: 8,
        paddingVertical: 14,
      }}
    >
      <View style={{ height: 48, justifyContent: "center" }}>
        <SymbolView
          name={icon}
          tintColor={theme.text}
          size={iconSize}
          weight={icon === "iphone" ? "light" : "regular"}
        />
      </View>
      <Text
        className="font-semibold"
        style={[trayDemoText.Title3, { color: theme.text }]}
      >
        {label}
      </Text>
    </PressableScale>
  );
};
