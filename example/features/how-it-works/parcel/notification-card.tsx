import { Text, View } from "react-native";
import { type SFSymbol, SymbolView } from "expo-symbols";
import { Note } from "@/shared/tray/text";
import { useTrayTheme } from "@/shared/tray/theme";
import { trayDemoText } from "@/shared/theme/tokens";
import type { CountryCode } from "./countries";
import { Flag } from "./flag";

export const NotificationCard = ({
  icon,
  country,
  title,
  body,
  time,
}: {
  icon: SFSymbol;
  country?: CountryCode;
  title: string;
  body: string;
  time: string;
}) => {
  const theme = useTrayTheme();

  return (
    <View
      style={{
        alignItems: "center",
        backgroundColor: theme.surface,
        borderRadius: 22,
        flexDirection: "row",
        gap: 12,
        paddingHorizontal: 14,
        paddingVertical: 12,
      }}
    >
      {country ? (
        <Flag code={country} size={42} />
      ) : (
        <View
          style={{
            alignItems: "center",
            backgroundColor: theme.sheet,
            borderCurve: "continuous",
            borderRadius: 11,
            height: 42,
            justifyContent: "center",
            width: 42,
          }}
        >
          <SymbolView
            name={icon}
            tintColor={theme.text}
            size={21}
            weight="semibold"
          />
        </View>
      )}
      <View style={{ flex: 1 }}>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <Text
            className="font-semibold"
            numberOfLines={1}
            style={[trayDemoText.Headline, { color: theme.text, flex: 1 }]}
          >
            {title}
          </Text>
          <Text
            className="font-medium"
            style={[
              trayDemoText.Footnote,
              { color: theme.muted, lineHeight: 22 },
            ]}
          >
            {time}
          </Text>
        </View>
        <Note>{body}</Note>
      </View>
    </View>
  );
};
