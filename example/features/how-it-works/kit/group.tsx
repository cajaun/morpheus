import { Children, Fragment, type ReactNode } from "react";
import { Switch, Text, View } from "react-native";
import { SymbolView } from "expo-symbols";
import { useTrayTheme } from "@/features/how-it-works/theme";
import { trayDemoText } from "@/shared/theme/tokens";
import { Note } from "./text";

export const Group = ({ children }: { children: ReactNode }) => {
  const theme = useTrayTheme();

  return (
    <View
      style={{
        backgroundColor: theme.surface,
        borderRadius: 22,
        overflow: "hidden",
      }}
    >
      {Children.toArray(children).map((child, index) => (
        <Fragment key={index}>
          {index > 0 ? (
            <View
              style={{
                backgroundColor: theme.line,
                height: 1,
                marginHorizontal: 18,
              }}
            />
          ) : null}
          {child}
        </Fragment>
      ))}
    </View>
  );
};

// a label and its value, the arrows mark a value that can be changed
export const Row = ({
  label,
  value,
  strong = false,
  changes = false,
}: {
  label: string;
  value: string;
  strong?: boolean;
  changes?: boolean;
}) => {
  const theme = useTrayTheme();

  return (
    <View
      style={{
        alignItems: "center",
        flexDirection: "row",
        gap: 8,
        minHeight: 58,
        paddingHorizontal: 18,
      }}
    >
      <Text
        className={strong ? "font-semibold" : "font-medium"}
        style={[
          trayDemoText.Title3,
          { color: strong ? theme.text : theme.muted },
        ]}
      >
        {label}
      </Text>
      <Text
        className="font-semibold"
        numberOfLines={1}
        style={[
          trayDemoText.Title3,
          { color: theme.text, flex: 1, textAlign: "right" },
        ]}
      >
        {value}
      </Text>
      {changes ? (
        <SymbolView
          name="chevron.up.chevron.down"
          tintColor={theme.muted}
          size={14}
          weight="bold"
        />
      ) : null}
    </View>
  );
};

export const SwitchRow = ({
  label,
  detail,
  value,
  onChange,
}: {
  label: string;
  detail?: string;
  value: boolean;
  onChange: (value: boolean) => void;
}) => {
  const theme = useTrayTheme();

  return (
    <View
      style={{
        alignItems: "center",
        flexDirection: "row",
        gap: 12,
        minHeight: 72,
        paddingHorizontal: 18,
        paddingVertical: 14,
      }}
    >
      <View style={{ flex: 1, gap: 1 }}>
        <Text
          className="font-semibold"
          style={[trayDemoText.Title3, { color: theme.text }]}
        >
          {label}
        </Text>
        {detail ? <Note>{detail}</Note> : null}
      </View>
      <Switch
        accessibilityLabel={label}
        ios_backgroundColor={theme.control}
        onValueChange={onChange}
        thumbColor={value ? theme.onAction : "#FFFFFF"}
        trackColor={{ false: theme.control, true: theme.action }}
        value={value}
      />
    </View>
  );
};
