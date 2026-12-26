import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { Note } from "@/shared/tray/text";
import { useTrayTheme } from "@/shared/tray/theme";
import { trayDemoText } from "@/shared/theme/tokens";
import type { CountryCode } from "./countries";
import { Flag } from "./flag";

export const PlaceLine = ({
  code,
  title,
  detail,
  value,
}: {
  code: CountryCode;
  title: string;
  detail: ReactNode;
  value?: string;
}) => {
  const theme = useTrayTheme();
  const text = [trayDemoText.Title3, { color: theme.text }];

  return (
    <View style={{ alignItems: "center", flexDirection: "row", gap: 14 }}>
      <Flag code={code} />
      <View style={{ flex: 1 }}>
        <Text className="font-semibold" numberOfLines={1} style={text}>
          {title}
        </Text>
        <Note lines={1}>{detail}</Note>
      </View>
      {value ? (
        <Text className="font-semibold" style={text}>
          {value}
        </Text>
      ) : null}
    </View>
  );
};
