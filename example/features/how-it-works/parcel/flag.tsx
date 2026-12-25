import { View } from "react-native";
import { Image } from "expo-image";
import { type SFSymbol, SymbolView } from "expo-symbols";
import { useTrayTheme } from "@/features/how-it-works/theme";
import { type CountryCode, FLAGS } from "./countries";

export const Flag = ({
  code,
  size = 40,
}: {
  code: CountryCode;
  size?: number;
}) => <Image source={FLAGS[code]} style={{ height: size, width: size }} />;

// several countries at once, each one laid over the last with a gap cut around it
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

// a country and what is going on there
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
          borderWidth: 3,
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
