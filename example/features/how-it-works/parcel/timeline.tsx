import { Text, View } from "react-native";
import { Note } from "@/shared/tray/text";
import { useTrayTheme } from "@/shared/tray/theme";
import { trayDemoText } from "@/shared/theme/tokens";
import type { CountryCode } from "./countries";
import { Flag } from "./flag";

export const Timeline = ({
  moments,
}: {
  moments: readonly {
    country: CountryCode;
    title: string;
    detail: string;
  }[];
}) => {
  const theme = useTrayTheme();

  return (
    <View style={{ paddingBottom: 8 }}>
      {moments.map((moment, index) => {
        const last = index === moments.length - 1;

        return (
          <View key={moment.title} style={{ flexDirection: "row", gap: 16 }}>
            <View style={{ alignItems: "center" }}>
              <Flag code={moment.country} size={46} />
              {last ? null : (
                <View
                  style={{ backgroundColor: theme.line, height: 30, width: 3 }}
                />
              )}
            </View>
            <View style={{ flex: 1 }}>
              <Text
                className="font-semibold"
                style={[trayDemoText.Title3, { color: theme.text }]}
              >
                {moment.title}
              </Text>
              <Note>{moment.detail}</Note>
            </View>
          </View>
        );
      })}
    </View>
  );
};
