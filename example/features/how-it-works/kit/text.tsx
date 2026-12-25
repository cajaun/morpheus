import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { useTrayTheme } from "@/features/how-it-works/theme";
import { trayDemoText } from "@/shared/theme/tokens";

export const Heading = ({ children }: { children: ReactNode }) => (
  <Text
    className="font-bold"
    style={[trayDemoText.Title2, { color: useTrayTheme().text }]}
  >
    {children}
  </Text>
);

export const Copy = ({ children }: { children: ReactNode }) => (
  <Text
    className="font-normal"
    style={[trayDemoText.Title2, { color: useTrayTheme().muted }]}
  >
    {children}
  </Text>
);

export const Note = ({
  children,
  lines,
  tone = "muted",
}: {
  children: ReactNode;
  // cuts it short after this many
  lines?: number;
  tone?: "muted" | "error";
}) => (
  <Text
    className="font-medium"
    numberOfLines={lines}
    style={[trayDemoText.Body, { color: useTrayTheme()[tone] }]}
  >
    {children}
  </Text>
);

export const ScreenTitle = ({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) => {
  const theme = useTrayTheme();

  return (
    <View style={{ gap: 10, paddingBottom: 14 }}>
      <Text
        className="font-semibold"
        style={[trayDemoText.LargeTitle, { color: theme.text, lineHeight: 38 }]}
      >
        {title}
      </Text>
      <Text
        className="font-medium"
        style={[trayDemoText.Title3, { color: theme.muted, lineHeight: 27 }]}
      >
        {children}
      </Text>
    </View>
  );
};
