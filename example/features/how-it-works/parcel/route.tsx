import { Text, View } from "react-native";
import { type SFSymbol, SymbolView } from "expo-symbols";
import { useTrayTheme } from "@/features/how-it-works/theme";
import { trayDemoText } from "@/shared/theme/tokens";
import { Flag } from "./flag";
import type { Place } from "./places";

// where a parcel starts and ends, with the way between them
export const Route = ({
  from,
  to,
  icon = "airplane",
  travelled,
}: {
  from: Place;
  to: Place;
  icon?: SFSymbol;
  // how far along the way it is, from 0 to 1, the icon sits there and the line behind it fills
  travelled?: number;
}) => {
  const theme = useTrayTheme();
  const line = (share: number, done: boolean) => (
    <View
      style={{
        backgroundColor: done ? theme.text : theme.line,
        borderRadius: 2,
        flex: share,
        height: 3,
      }}
    />
  );
  const city = [trayDemoText.Title3, { color: theme.text, flex: 1 }];

  return (
    <View style={{ gap: 10, paddingBottom: 6 }}>
      <View style={{ alignItems: "center", flexDirection: "row", gap: 12 }}>
        <Flag code={from.code} size={60} />
        {line(travelled ?? 0.5, travelled !== undefined)}
        <SymbolView
          name={icon}
          tintColor={theme.text}
          size={24}
          weight="medium"
        />
        {line(1 - (travelled ?? 0.5), false)}
        <Flag code={to.code} size={60} />
      </View>
      <View style={{ flexDirection: "row", gap: 12 }}>
        <Text className="font-semibold" numberOfLines={1} style={city}>
          {from.city}
        </Text>
        <Text
          className="font-semibold"
          numberOfLines={1}
          style={[city, { textAlign: "right" }]}
        >
          {to.city}
        </Text>
      </View>
    </View>
  );
};
