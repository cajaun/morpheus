import { Text, View } from "react-native";
import { type SFSymbol, SymbolView } from "expo-symbols";
import { Note } from "@/features/how-it-works/kit/text";
import { useTrayTheme } from "@/features/how-it-works/theme";
import { trayDemoText } from "@/shared/theme/tokens";

// the stops of a parcel in order
export const Timeline = ({
  moments,
}: {
  moments: readonly { icon: SFSymbol; title: string; detail: string }[];
}) => {
  const theme = useTrayTheme();

  return (
    <View style={{ paddingBottom: 8 }}>
      {moments.map((moment, index) => {
        const last = index === moments.length - 1;

        return (
          <View key={moment.icon} style={{ flexDirection: "row", gap: 16 }}>
            <View style={{ alignItems: "center" }}>
              <View
                style={{
                  alignItems: "center",
                  backgroundColor: theme.surface,
                  borderRadius: 23,
                  height: 46,
                  justifyContent: "center",
                  width: 46,
                }}
              >
                <SymbolView
                  name={moment.icon}
                  tintColor={theme.text}
                  size={20}
                />
              </View>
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
