import { Text, View } from "react-native";
import * as Haptics from "expo-haptics";
import { trayDemoText } from "@/shared/theme/tokens";
import { PressableScale } from "@/shared/ui/pressable-scale";

const WEEK = ["M", "T", "W", "T", "F", "S", "S"] as const;

// the seven days of the week, each one on or off
export const WeekDays = ({
  days,
  onToggle,
  color,
  onColor,
  restColor,
}: {
  days: readonly number[];
  onToggle?: (day: number) => void;
  color: string;
  onColor: string;
  restColor: string;
}) => (
  <View style={{ alignSelf: "stretch", flexDirection: "row", gap: 6 }}>
    {WEEK.map((label, day) => {
      const on = days.includes(day);

      return (
        <PressableScale
          key={day}
          onPress={
            onToggle
              ? () => {
                  void Haptics.selectionAsync();
                  onToggle(day);
                }
              : undefined
          }
          style={{
            alignItems: "center",
            aspectRatio: 1,
            backgroundColor: on ? color : restColor,
            borderRadius: 40,
            flex: 1,
            justifyContent: "center",
          }}
        >
          <Text
            className="font-bold"
            style={[
              trayDemoText.Headline,
              { color: on ? onColor : color, opacity: on ? 1 : 0.6 },
            ]}
          >
            {label}
          </Text>
        </PressableScale>
      );
    })}
  </View>
);
