import { Text, View } from "react-native";
import { SelectBackground, SelectTick } from "@/shared/tray/selection";
import { Note } from "@/shared/tray/text";
import { FlagBadge } from "@/features/how-it-works/parcel/flag";
import { tick } from "@/shared/tray/haptics";
import { useTrayTheme } from "@/shared/tray/theme";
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
        tick();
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
          <FlagBadge code="ca" icon={speed.icon} size={52} />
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
