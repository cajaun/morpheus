import type { ReactNode } from "react";
import { View } from "react-native";
import { Image } from "expo-image";
import { type SFSymbol, SymbolView } from "expo-symbols";
import { Note } from "@/shared/tray/text";
import { useTrayTheme } from "@/shared/tray/theme";
import { type CountryCode, FLAGS } from "./countries";

export const Flag = ({
  code,
  size = 40,
}: {
  code: CountryCode;
  size?: number;
}) => <Image source={FLAGS[code]} style={{ height: size, width: size }} />;

export const FlagNote = ({
  code,
  children,
  tone,
}: {
  code: CountryCode;
  children: ReactNode;
  tone?: "muted" | "error";
}) => (
  <View style={{ alignItems: "center", flexDirection: "row", gap: 10 }}>
    <Flag code={code} size={22} />
    <View style={{ flex: 1 }}>
      <Note tone={tone}>{children}</Note>
    </View>
  </View>
);

export const FlagStack = ({
  codes,
  size = 64,
}: {
  codes: readonly CountryCode[];
  size?: number;
}) => {
  const theme = useTrayTheme();
  const gap = Math.max(2, Math.round(size / 18));

  return (
    <View style={{ flexDirection: "row", marginLeft: -gap }}>
      {codes.map((code, index) => (
        <View
          key={code}
          style={{
            backgroundColor: theme.sheet,
            borderRadius: size,
            marginLeft: index === 0 ? 0 : -size * 0.3,
            padding: gap,
          }}
        >
          <Flag code={code} size={size} />
        </View>
      ))}
    </View>
  );
};

export const FlagBadge = ({
  code,
  icon,
  size = 72,
}: {
  code: CountryCode;
  icon: SFSymbol;
  size?: number;
}) => {
  const theme = useTrayTheme();
  const badge = size * 0.46;

  return (
    <View style={{ height: size, width: size }}>
      <Flag code={code} size={size} />
      <View
        style={{
          alignItems: "center",
          backgroundColor: theme.action,
          borderColor: theme.sheet,
          borderRadius: badge,
          borderWidth: size > 48 ? 3 : 2,
          bottom: -4,
          height: badge,
          justifyContent: "center",
          position: "absolute",
          right: -8,
          width: badge,
        }}
      >
        <SymbolView
          name={icon}
          tintColor={theme.onAction}
          size={badge * 0.46}
          weight="bold"
        />
      </View>
    </View>
  );
};
