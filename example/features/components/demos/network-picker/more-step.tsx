import { useMemo } from "react";
import { Pressable, Text, View } from "react-native";
import { SymbolView } from "expo-symbols";
import { Tray } from "react-native-morpheus";
import { SearchField } from "@/features/components/kit/search-field";
import { trayDemoColors, trayDemoText } from "@/shared/theme/tokens";
import { CONTINUE_PURPLE } from "./continue-button";
import { NetworkBadge, NetworkLabel } from "./network-card";
import { MORE_NETWORKS } from "./networks";

export const NetworksStep = ({
  query,
  onChangeQuery,
  selectedKey,
  onSelect,
}: {
  query: string;
  onChangeQuery: (value: string) => void;
  selectedKey: string | null;
  onSelect: (key: string) => void;
}) => {
  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();

    return needle.length === 0
      ? MORE_NETWORKS
      : MORE_NETWORKS.filter((network) =>
          network.name.toLowerCase().includes(needle),
        );
  }, [query]);

  return (
    <Tray.Body>
      <Tray.Section style={{ gap: 20 }}>
        <SearchField
          autoCapitalize="none"
          placeholder="Search"
          value={query}
          onChangeText={onChangeQuery}
        />

        <View style={{ gap: 4 }}>
          {results.map((network) => {
            const selected = network.key === selectedKey;

            return (
              <Pressable
                key={network.key}
                onPress={() => onSelect(network.key)}
                style={{
                  alignItems: "center",
                  flexDirection: "row",
                  gap: 16,
                  height: 64,
                }}
              >
                <NetworkBadge network={network} />
                <View style={{ flex: 1 }}>
                  <NetworkLabel network={network} />
                </View>
                {selected ? (
                  <SymbolView
                    name="checkmark.circle.fill"
                    type="palette"
                    tintColor={CONTINUE_PURPLE}
                    size={24}
                  />
                ) : null}
              </Pressable>
            );
          })}

          {results.length === 0 ? (
            <Text
              className="font-medium"
              style={[
                trayDemoText.Body,
                { color: trayDemoColors.mutedText, paddingVertical: 20 },
              ]}
            >
              No networks match “{query.trim()}”.
            </Text>
          ) : null}
        </View>
      </Tray.Section>
    </Tray.Body>
  );
};
