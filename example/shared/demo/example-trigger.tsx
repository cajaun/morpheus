import { Text } from "react-native";
import { useDemoTheme } from "@/shared/theme/demo-theme";
import { trayDemoText } from "@/shared/theme/tokens";
import { PressableScale } from "@/shared/ui/pressable-scale";

const HEIGHT = 50;

// the button at the bottom of every demo page, it opens the demo's tray
export const ExampleTrigger = ({
  label = "Open",
  matchesTray = false,
}: {
  label?: string;
  // sets the label like a tray's own button, for a tray that grows out of this one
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
          matchesTray ? trayDemoText.Button : { fontFamily: "Sf-bold" },
          { color: theme.actionForeground },
        ]}
      >
        {label}
      </Text>
    </PressableScale>
  );
};
