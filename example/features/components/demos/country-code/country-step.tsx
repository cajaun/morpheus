import { useMemo, useState } from "react";
import { Pressable, Text } from "react-native";
import { SymbolView } from "expo-symbols";
import { Tray } from "react-native-morpheus";
import { SearchField } from "@/features/components/kit/search-field";
import { trayDemoColors, trayDemoText } from "@/shared/theme/tokens";
import { PURPLE } from "./colors";
import { COUNTRIES } from "./countries";

const CountryRow = ({
  name,
  code,
  selected,
  onPress,
}: {
  name: string;
  code: string;
  selected: boolean;
  onPress: () => void;
}) => (
  <Pressable
    onPress={onPress}
    style={{ alignItems: "center", flexDirection: "row", gap: 8, height: 56 }}
  >
    <Text className="font-bold" style={trayDemoText.Title3}>
      {name}
    </Text>
    <Text
      className="font-semibold"
      style={[trayDemoText.Body, { color: trayDemoColors.mutedText, flex: 1 }]}
    >
      {code}
    </Text>
    {selected ? (
      <SymbolView
        name="checkmark.circle.fill"
        type="palette"
        tintColor={PURPLE}
        size={24}
      />
    ) : null}
  </Pressable>
);

export const CountryStep = ({
  selected,
  onSelect,
}: {
  selected: string;
  onSelect: (name: string) => void;
}) => {
  const [query, setQuery] = useState("");
  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();

    return COUNTRIES.filter(
      ([name, code]) =>
        name.toLowerCase().includes(needle) || code.includes(needle),
    );
  }, [query]);

  return (
    <Tray.Body>
      <SearchField
        value={query}
        onChangeText={setQuery}
        placeholder="Search Country"
        style={{ borderRadius: 18, height: 52, marginTop: 20 }}
      />
      {/* the list fades out under the field above it and the footer below it */}
      <Tray.Section
        scrollable
        contentContainerStyle={{ gap: 0, paddingTop: 12 }}
      >
        {results.map(([name, code]) => (
          <CountryRow
            key={name}
            name={name}
            code={code}
            selected={name === selected}
            onPress={() => onSelect(name)}
          />
        ))}
        {results.length === 0 ? (
          <Text
            className="font-medium"
            style={[
              trayDemoText.Body,
              { color: trayDemoColors.mutedText, paddingVertical: 20 },
            ]}
          >
            No countries match “{query.trim()}”.
          </Text>
        ) : null}
      </Tray.Section>
    </Tray.Body>
  );
};
