import { type SFSymbol, SymbolView } from "expo-symbols";
import { Tray } from "react-native-morpheus";
import { usePreferences } from "@/shared/preferences/store";
import { useDemoTheme } from "@/shared/theme/demo-theme";

const SIZE = 36;

export const NavigationTrigger = ({
  icon,
  label,
}: {
  icon: SFSymbol;
  label: string;
}) => (
  <Tray.Trigger
    accessibilityLabel={label}
    accessibilityRole="button"
    haptics={usePreferences().haptics && "feedback"}
    style={{
      alignItems: "center",
      height: SIZE,
      justifyContent: "center",
      width: SIZE,
    }}
  >
    <SymbolView
      name={icon}
      size={20}
      weight="semibold"
      tintColor={useDemoTheme().primary}
    />
  </Tray.Trigger>
);
