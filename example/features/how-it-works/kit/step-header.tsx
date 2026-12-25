import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { type SFSymbol, SymbolView } from "expo-symbols";
import { Tray, useTrayNavigation } from "react-native-morpheus";
import {
  TRAY_HEADER_CLOSE_BUTTON_SIZE,
  TRAY_HEADER_CLOSE_ICON_SIZE,
} from "react-native-morpheus/constants";
import { useTrayTheme } from "@/features/how-it-works/theme";
import { trayDemoText } from "@/shared/theme/tokens";

// the pieces every How it works tray is made of, black and white in the Aave tray's type and spacing

// the gap Tray.Header leaves above its own separator
const HEADER_RULE_GAP = 21;

export const HeaderAction = ({
  icon,
  onPress,
  label,
}: {
  icon: SFSymbol;
  onPress: () => void;
  label: string;
}) => {
  const theme = useTrayTheme();

  return (
    <Tray.HeaderButton
      accessibilityLabel={label}
      accessibilityRole="button"
      onPress={onPress}
      style={{ backgroundColor: theme.button }}
    >
      <SymbolView
        name={icon}
        tintColor={theme.muted}
        size={TRAY_HEADER_CLOSE_ICON_SIZE}
        weight="bold"
      />
    </Tray.HeaderButton>
  );
};

// a header button's face, for a tray that opens from it
export const HeaderIcon = ({ icon }: { icon: SFSymbol }) => {
  const theme = useTrayTheme();

  return (
    <View
      style={{
        alignItems: "center",
        backgroundColor: theme.button,
        borderRadius: TRAY_HEADER_CLOSE_BUTTON_SIZE / 2,
        height: TRAY_HEADER_CLOSE_BUTTON_SIZE,
        justifyContent: "center",
        width: TRAY_HEADER_CLOSE_BUTTON_SIZE,
      }}
    >
      <SymbolView
        name={icon}
        tintColor={theme.muted}
        size={TRAY_HEADER_CLOSE_ICON_SIZE}
        weight="bold"
      />
    </View>
  );
};

// a first step closes from the right, later steps go back from the left
export const StepHeader = ({
  title,
  back: showsBack = false,
  right,
}: {
  title: string;
  back?: boolean;
  right?: ReactNode;
}) => {
  const theme = useTrayTheme();
  const { back, close } = useTrayNavigation();

  return (
    <Tray.Header style={{ gap: HEADER_RULE_GAP }}>
      <Tray.HeaderRow
        left={
          showsBack ? (
            <HeaderAction icon="chevron.left" label="Back" onPress={back} />
          ) : undefined
        }
        right={
          right ??
          (showsBack ? undefined : (
            <HeaderAction icon="xmark" label="Close" onPress={close} />
          ))
        }
      >
        <Text
          className="font-semibold"
          style={[trayDemoText.Title1, { color: theme.text }]}
        >
          {title}
        </Text>
      </Tray.HeaderRow>
      {/* the header's own separator has one fixed color */}
      <Tray.Separator style={{ backgroundColor: theme.line, opacity: 0.6 }} />
    </Tray.Header>
  );
};

// a large symbol beside a close button, for a tray with no title bar
export const InfoTop = ({ icon }: { icon: SFSymbol }) => {
  const theme = useTrayTheme();
  const { close } = useTrayNavigation();

  return (
    <View
      style={{
        alignItems: "flex-start",
        flexDirection: "row",
        justifyContent: "space-between",
        paddingBottom: 4,
      }}
    >
      <SymbolView
        name={icon}
        tintColor={theme.text}
        size={52}
        weight="regular"
      />
      <HeaderAction icon="xmark" label="Close" onPress={close} />
    </View>
  );
};
