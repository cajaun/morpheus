import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { type SFSymbol, SymbolView } from "expo-symbols";
import { Tray, useTrayNavigation } from "react-native-morpheus";
import {
  TRAY_HEADER_CLOSE_BUTTON_SIZE,
  TRAY_HEADER_CLOSE_ICON_SIZE,
} from "react-native-morpheus/constants";
import { useTrayTheme } from "@/shared/tray/theme";
import { trayDemoText } from "@/shared/theme/tokens";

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

export const StepHeader = ({
  title,
  back: backTo = false,
  right,
}: {
  title: string;
  back?: boolean | string;
  right?: ReactNode;
}) => {
  const theme = useTrayTheme();
  const { back, close, goTo } = useTrayNavigation();
  const goBack = () => {
    if (typeof backTo === "string") {
      goTo(backTo);
    } else {
      back();
    }
  };

  return (
    <Tray.Header style={{ gap: HEADER_RULE_GAP }}>
      <Tray.HeaderRow
        left={
          backTo ? (
            <HeaderAction icon="chevron.left" label="Back" onPress={goBack} />
          ) : undefined
        }
        right={
          right ??
          (backTo ? undefined : (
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
      <Tray.Separator style={{ backgroundColor: theme.line, opacity: 0.6 }} />
    </Tray.Header>
  );
};
