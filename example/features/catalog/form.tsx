import React from "react";
import {
  type StyleProp,
  StyleSheet,
  Text,
  type TextStyle,
  TouchableHighlight,
  View,
  type ViewStyle,
} from "react-native";
import { type Href, Link } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useDemoTheme } from "@/shared/theme/demo-theme";

// one rounded card of rows with an inset hairline between them
export const FormSection = ({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) => {
  const theme = useDemoTheme();

  return (
    <View collapsable={false} style={[styles.section, style]}>
      {React.Children.toArray(children).map((child, index) => (
        <React.Fragment key={index}>
          {index > 0 ? (
            <View
              style={[styles.separator, { backgroundColor: theme.separator }]}
            />
          ) : null}
          {child}
        </React.Fragment>
      ))}
    </View>
  );
};

const RowText = ({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<TextStyle>;
}) => (
  <Text numberOfLines={1} style={[styles.text, style]}>
    {children}
  </Text>
);

export const FormLink = ({ href, label }: { href: Href; label: string }) => {
  const theme = useDemoTheme();

  return (
    <Link asChild href={href}>
      <TouchableHighlight underlayColor={theme.pressed}>
        <View style={styles.row}>
          <RowText style={[styles.grow, { color: theme.primary }]}>
            {label}
          </RowText>
          <SymbolView
            name="chevron.right"
            size={14}
            weight="bold"
            tintColor={theme.chevron}
          />
        </View>
      </TouchableHighlight>
    </Link>
  );
};

export const FormValue = ({
  label,
  value,
}: {
  label: string;
  value: string;
}) => {
  const theme = useDemoTheme();

  return (
    <View style={styles.row}>
      <RowText style={[styles.grow, { color: theme.secondary }]}>
        {label}
      </RowText>
      <RowText style={{ color: theme.accent }}>{value}</RowText>
    </View>
  );
};

const styles = StyleSheet.create({
  section: {
    borderRadius: 28,
    overflow: "hidden",
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    marginHorizontal: 20,
    marginTop: -0.5,
  },
  row: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
    // 44 of content plus 11 above and below
    minHeight: 66,
    paddingHorizontal: 20,
  },
  grow: {
    flex: 1,
  },
  text: {
    fontFamily: "Sf-semibold",
    fontSize: 17,
    lineHeight: 22,
  },
});
