import { Text, View } from "react-native";
import * as Haptics from "expo-haptics";
import { SymbolView } from "expo-symbols";
import {
  SelectBackground,
  SelectTick,
} from "@/features/how-it-works/kit/selection";
import { Note } from "@/features/how-it-works/kit/text";
import { useTrayTheme } from "@/features/how-it-works/theme";
import { trayDemoText } from "@/shared/theme/tokens";
import { PressableScale } from "@/shared/ui/pressable-scale";
import { SPEEDS } from "./pricing";

export const SpeedCard = ({
  speed,
  selected,
  onPress,
}: {
  speed: (typeof SPEEDS)[number];
  selected: boolean;
  onPress: () => void;
}) => {
  const theme = useTrayTheme();

  return (
    <PressableScale
      onPress={() => {
        void Haptics.selectionAsync();
        onPress();
      }}
      style={{ alignItems: "center", flex: 1, gap: 6 }}
    >
      <SelectBackground selected={selected} style={{ borderRadius: 30 }} />
      <View style={{ padding: 7, width: "100%" }}>
        <View
          style={{
            backgroundColor: theme.sheet,
            borderColor: theme.line,
            borderRadius: 23,
            borderWidth: 1,
            height: 216,
            justifyContent: "space-between",
            padding: 16,
          }}
        >
          <SymbolView
            name={speed.icon}
            tintColor={theme.text}
            size={40}
            weight="medium"
            style={{ height: 44, width: 52 }}
          />
          <View style={{ gap: 2 }}>
            <Text
              className="font-bold"
              style={{ color: theme.text, fontSize: 28, lineHeight: 34 }}
            >
              {speed.days}
            </Text>
            <Note>{speed.route}</Note>
            <Text
              className="font-semibold"
              style={[
                trayDemoText.Title3,
                { color: theme.text, paddingTop: 10 },
              ]}
            >
              ${speed.price}
            </Text>
          </View>
        </View>
      </View>
      <View
        style={{
          alignItems: "center",
          flexDirection: "row",
          paddingBottom: 14,
          paddingHorizontal: 16,
          width: "100%",
        }}
      >
        <Text
          className="font-semibold"
          style={[trayDemoText.Title3, { color: theme.text, flex: 1 }]}
        >
          {speed.label}
        </Text>
        <SelectTick selected={selected} />
      </View>
    </PressableScale>
  );
};
