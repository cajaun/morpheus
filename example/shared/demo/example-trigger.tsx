import { Text } from "react-native";
import { useDemoTheme } from "@/shared/theme/demo-theme";
import { trayDemoText } from "@/shared/theme/tokens";
import { PressableScale } from "@/shared/ui/pressable-scale";

const HEIGHT = 50;

export const ExampleTrigger = ({
  label = "Open",
  matchesTray = false,
}: {
  label?: string;
  matchesTray?: boolean;
}) => {
  const theme = useDemoTheme();

  return (
    <PressableScale
      style={{
        alignItems: "center",
        backgroundColor: theme.actionSurface,
        borderRadius: HEIGHT / 2,
        height: HEIGHT,
        justifyContent: "center",
      }}
    >
      <Text
        className={matchesTray ? "font-bold" : "text-2xl"}
        style={[
          matchesTray ? trayDemoText.Button : { fontWeight: "700" },
          { color: theme.actionForeground },
        ]}
      >
        {label}
      </Text>
    </PressableScale>
  );
};
