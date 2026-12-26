import { Text, View } from "react-native";
import { type SFSymbol, SymbolView } from "expo-symbols";
import { useTrayTheme } from "@/shared/tray/theme";
import { trayDemoText } from "@/shared/theme/tokens";

export const Perk = ({ icon, title }: { icon: SFSymbol; title: string }) => {
  const theme = useTrayTheme();

  return (
    <View style={{ alignItems: "center", flexDirection: "row", gap: 14 }}>
      <SymbolView
        name={icon}
        tintColor={theme.text}
        size={23}
        weight="medium"
        style={{ height: 28, width: 32 }}
      />
      <Text
        className="font-semibold"
        style={[trayDemoText.Title3, { color: theme.text, flex: 1 }]}
      >
        {title}
      </Text>
    </View>
  );
};
