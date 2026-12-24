import { useMemo, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { SymbolView } from "expo-symbols";
import { Tray, useTrayNavigation } from "react-native-morpheus";
import { trayDemoColors, trayDemoText } from "@/shared/theme/tokens";
import { ExampleTrigger } from "../shared/example-trigger";
import { trayTextInputStyle } from "../shared/input-styles";
import { AaveStyleStepHeader, DemoCard, DemoCopy } from "../step-footers/shared";

const GREY = "#EFEFF1";
const PURPLE = "#8E8AFF";

const COUNTRIES: [name: string, code: string][] = [
  ["Antigua and Barbuda", "+1"],
  ["Argentina", "+54"],
  ["Australia", "+61"],
  ["Bahamas", "+1"],
  ["Barbados", "+1"],
  ["Belize", "+501"],
  ["Brazil", "+55"],
  ["Canada", "+1"],
  ["Colombia", "+57"],
  ["Cuba", "+53"],
  ["Dominica", "+1"],
  ["France", "+33"],
  ["Germany", "+49"],
  ["Ghana", "+233"],
  ["Grenada", "+1"],
  ["Guyana", "+592"],
  ["Haiti", "+509"],
  ["India", "+91"],
  ["Jamaica", "+1"],
  ["Japan", "+81"],
  ["Kenya", "+254"],
  ["Mexico", "+52"],
  ["Nigeria", "+234"],
  ["Panama", "+507"],
  ["Saint Lucia", "+1"],
  ["Trinidad and Tobago", "+1"],
  ["United Kingdom", "+44"],
  ["United States", "+1"],
];

const FooterButton = ({
  label,
  color,
  textColor = trayDemoColors.white,
  action = "next",
}: {
  label: string;
  color: string;
  textColor?: string;
  action?: "next" | "close";
}) => {
  const navigation = useTrayNavigation();

  return (
    <Tray.PrimaryButton
      onPress={navigation[action]}
      style={{ backgroundColor: color }}
    >
      <Text
        className="font-bold"
        style={[trayDemoText.Button, { color: textColor }]}
      >
        {label}
      </Text>
    </Tray.PrimaryButton>
  );
};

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
      borderRadius: 18,
      flexDirection: "row",
      gap: 12,
      height: 52,
      marginTop: 20,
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
    <Tray.TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder="Search Country"
      placeholderTextColor={trayDemoColors.secondaryText}
      autoCorrect={false}
      autoComplete="off"
      clearButtonMode="while-editing"
      returnKeyType="search"
      spellCheck={false}
      style={{ ...trayTextInputStyle, flex: 1, height: 28 }}
    />
  </View>
);

const CountryStep = ({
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
      <SearchField value={query} onChangeText={setQuery} />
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

// a footer that changes color between steps, a list longer than the screen and a step that slides in
const CountryCodeTray = () => {
  const [selected, setSelected] = useState("Jamaica");

  return (
    <Tray.Root
      stepOptions={{
        className: "bg-white",
        footerStyle: { backgroundColor: trayDemoColors.white },
      }}
    >
      <Tray.Trigger haptics="feedback">
        <ExampleTrigger label="Country Code" />
      </Tray.Trigger>

      <Tray.Step key="phone">
        <AaveStyleStepHeader title="Your Number" first />
        <Tray.Body>
          <Tray.Section>
            <DemoCopy>
              Add a phone number so you can recover your account if you lose
              this device.
            </DemoCopy>
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <FooterButton
            label="Choose Country"
            color={GREY}
            textColor="#101318"
          />
        </Tray.Footer>
      </Tray.Step>

      {/* no height anywhere, the tray stops at its limit, the list scrolls and gets shorter while the keyboard is up */}
      <Tray.Step key="country" options={{ keyboardAware: true }}>
        <AaveStyleStepHeader title="Country Code" />
        <CountryStep selected={selected} onSelect={setSelected} />
        <Tray.Footer>
          <FooterButton label="Continue" color={PURPLE} />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step key="secure" options={{ contentTransition: "slide" }}>
        <AaveStyleStepHeader title="Secure Account" />
        <Tray.Body>
          <Tray.Section>
            <DemoCard
              height={260}
              color="#F1F0FF"
              tint={PURPLE}
              icon="lock.open.fill"
            />
            <DemoCopy>
              Face ID keeps your account safe on this device.
            </DemoCopy>
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <FooterButton label="Secure Account" color={PURPLE} />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step key="done" options={{ contentTransition: "slide" }}>
        <AaveStyleStepHeader title="All Set" />
        <Tray.Body>
          <Tray.Section>
            <DemoCard
              height={260}
              color="#E4F8E9"
              tint="#22C766"
              icon="lock.fill"
            />
            <DemoCopy>Your number in {selected} is ready to verify.</DemoCopy>
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <FooterButton label="Done" color="#101318" action="close" />
        </Tray.Footer>
      </Tray.Step>
    </Tray.Root>
  );
};

export default CountryCodeTray;
