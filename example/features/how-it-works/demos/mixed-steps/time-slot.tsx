import { Text } from "react-native";
import * as Haptics from "expo-haptics";
import { useTrayTheme } from "@/features/how-it-works/theme";
import { trayDemoText } from "@/shared/theme/tokens";
import { PressableScale } from "@/shared/ui/pressable-scale";

export const TimeSlot = ({
  time,
  selected,
  onPress,
}: {
  time: string;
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
      style={{
        alignItems: "center",
        backgroundColor: selected ? theme.action : theme.surface,
        borderRadius: 18,
        flex: 1,
        height: 56,
        justifyContent: "center",
      }}
    >
      <Text
        className="font-semibold"
        style={[
          trayDemoText.Title3,
          { color: selected ? theme.onAction : theme.text },
        ]}
      >
        {time}
      </Text>
    </PressableScale>
  );
};
