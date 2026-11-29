import { useMemo, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { SymbolView } from "expo-symbols";
import { Tray, useTrayNavigation } from "react-native-morpheus";
import { TRAY_HEADER_CLOSE_ICON_SIZE } from "react-native-morpheus/constants";
import { trayDemoColors, trayDemoText } from "@/shared/theme/tokens";
import { PressableScale } from "@/shared/ui/pressable-scale";
import { ExampleTrigger } from "../shared/example-trigger";
import { trayTextInputStyle } from "../shared/input-styles";

type Network = {
  key: string;
  name: string;
  minimum: number;
  // a plain badge stands in for each network's mark
  badge: string;
  badgeColor: string;
};

const POPULAR_NETWORKS: Network[] = [
  { key: "arbitrum", name: "Arbitrum", minimum: 2, badge: "A", badgeColor: "#2D374B" },
  { key: "base", name: "Base", minimum: 2, badge: "B", badgeColor: "#0052FF" },
  { key: "ethereum", name: "Ethereum", minimum: 3, badge: "E", badgeColor: "#25292E" },
  { key: "tron", name: "Tron", minimum: 2, badge: "T", badgeColor: "#EB0029" },
  { key: "bnb", name: "BNB Smart Chain", minimum: 2, badge: "B", badgeColor: "#F0B90B" },
];

const MORE_NETWORKS: Network[] = [
  { key: "optimism", name: "Optimism", minimum: 2, badge: "O", badgeColor: "#FF0420" },
  { key: "monad", name: "Monad", minimum: 2, badge: "M", badgeColor: "#836EF9" },
  { key: "hyperevm", name: "HyperEVM", minimum: 2, badge: "H", badgeColor: "#3FD9C0" },
];

const CONTINUE_PURPLE = "#7B61FF";
const CONTINUE_PURPLE_DISABLED = "#DCD8FB";
const CARD_BORDER = "#EFEFF1";

const HeaderIcon = ({ name }: { name: "chevron.left" | "xmark" }) => (
  <SymbolView
    name={name}
    type="palette"
    tintColor="#787878"
    size={TRAY_HEADER_CLOSE_ICON_SIZE}
    weight="semibold"
  />
);

// the first step closes from its leading button, later steps go back
const NetworkHeader = ({
  title,
  leading,
}: {
  title: string;
  leading: "close" | "back";
}) => {
  const { back, close } = useTrayNavigation();

  return (
    <Tray.Header withSeparator>
      <Tray.HeaderRow
        left={
          <Tray.HeaderButton onPress={leading === "back" ? back : close}>
            <HeaderIcon name="chevron.left" />
          </Tray.HeaderButton>
        }
      >
        <Text className="font-bold" style={trayDemoText.Title1}>
          {title}
        </Text>
      </Tray.HeaderRow>
    </Tray.Header>
  );
};

const NetworkBadge = ({ network }: { network: Network }) => (
  <View
    style={{
      alignItems: "center",
      backgroundColor: network.badgeColor,
      borderRadius: 20,
      height: 40,
      justifyContent: "center",
      width: 40,
    }}
  >
    <Text className="font-bold text-white" style={trayDemoText.Headline}>
      {network.badge}
    </Text>
  </View>
);

const NetworkLabel = ({ network }: { network: Network }) => (
  <View style={{ alignItems: "baseline", flexDirection: "row", gap: 10 }}>
    <Text className="font-bold" style={trayDemoText.Title3}>
      {network.name}
    </Text>
    <Text
      className="font-semibold"
      style={[trayDemoText.Body, { color: trayDemoColors.mutedText }]}
    >
      Min. ${network.minimum}
    </Text>
  </View>
);

// a bordered card row, the first step's list
const NetworkCard = ({
  children,
  onPress,
}: {
  children: React.ReactNode;
  onPress: () => void;
}) => (
  <PressableScale
    onPress={onPress}
    style={{
      alignItems: "center",
      borderColor: CARD_BORDER,
      borderRadius: 24,
      borderWidth: 1.5,
      flexDirection: "row",
      gap: 16,
      height: 76,
      paddingHorizontal: 20,
    }}
  >
    {children}
  </PressableScale>
);

const NetworkStep = () => {
  const { close, next } = useTrayNavigation();

  return (
    <Tray.Body>
      <Tray.Section style={{ gap: 12 }}>
        {POPULAR_NETWORKS.map((network) => (
          // picking a popular network finishes the flow
          <NetworkCard key={network.key} onPress={close}>
            <NetworkBadge network={network} />
            <NetworkLabel network={network} />
          </NetworkCard>
        ))}

        <NetworkCard onPress={next}>
          <Text className="font-bold" style={[trayDemoText.Title3, { flex: 1 }]}>
            More Networks
          </Text>
          <SymbolView
            name="chevron.right"
            type="palette"
            tintColor="#787878"
            size={16}
            weight="semibold"
          />
        </NetworkCard>
      </Tray.Section>
    </Tray.Body>
  );
};

const SearchField = ({
  value,
  onChangeText,
}: {
  value: string;
  onChangeText: (value: string) => void;
}) => (
  <View
    style={{
      alignItems: "center",
      backgroundColor: trayDemoColors.fieldBackground,
      borderRadius: 20,
      flexDirection: "row",
      gap: 12,
      height: 56,
      paddingHorizontal: 18,
    }}
  >
    <SymbolView
      name="magnifyingglass"
      type="palette"
      tintColor={trayDemoColors.mutedText}
      size={20}
      weight="semibold"
    />
    {/* no autoFocus, the keyboard only comes up when the field is tapped */}
    <Tray.TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder="Search"
      placeholderTextColor={trayDemoColors.secondaryText}
      autoCapitalize="none"
      autoCorrect={false}
      autoComplete="off"
      clearButtonMode="while-editing"
      returnKeyType="search"
      spellCheck={false}
      style={{ ...trayTextInputStyle, flex: 1, height: 28 }}
    />
  </View>
);

const NetworksStep = ({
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
        <SearchField value={query} onChangeText={onChangeQuery} />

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

const ContinueButton = ({ disabled }: { disabled: boolean }) => {
  const { close } = useTrayNavigation();

  return (
    <Tray.PrimaryButton
      onPress={disabled ? undefined : close}
      style={{
        backgroundColor: disabled ? CONTINUE_PURPLE_DISABLED : CONTINUE_PURPLE,
      }}
    >
      <Text className="font-bold text-white" style={trayDemoText.Button}>
        Continue
      </Text>
    </Tray.PrimaryButton>
  );
};

// a network picker, the popular networks first and a searchable list one step in
const NetworkPickerTray = () => {
  const [query, setQuery] = useState("");
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  return (
    <Tray.Root
      stepOptions={{
        className: "bg-white",
        footerStyle: { backgroundColor: trayDemoColors.white },
      }}
    >
      <Tray.Trigger haptics="feedback">
        <ExampleTrigger label="Network" />
      </Tray.Trigger>

      <Tray.Step key="network">
        <NetworkHeader title="Network" leading="close" />
        <NetworkStep />
      </Tray.Step>

      {/* keyboard aware so the tray lifts above the keyboard once the search field is tapped */}
      <Tray.Step key="networks" options={{ keyboardAware: true }}>
        <NetworkHeader title="Networks" leading="back" />
        <NetworksStep
          query={query}
          onChangeQuery={setQuery}
          selectedKey={selectedKey}
          onSelect={(key) =>
            setSelectedKey((current) => (current === key ? null : key))
          }
        />
        {/* the footer leaves with its step's content, faded in place it stays pinned to the sheet's bottom edge and slides over the taller step as the sheet grows */}
        <Tray.Footer exit="withContent">
          <ContinueButton disabled={selectedKey === null} />
        </Tray.Footer>
      </Tray.Step>
    </Tray.Root>
  );
};

export default NetworkPickerTray;
