import { useMemo, useState } from "react";
import { Text, View } from "react-native";
import { Tray, useTrayNavigation } from "react-native-morpheus";
import { Action, FinishAction } from "@/features/how-it-works/kit/actions";
import { Field, SearchField } from "@/features/how-it-works/kit/fields";
import { Group, Row } from "@/features/how-it-works/kit/group";
import {
  LIST_CONTENT_STYLE,
  LIST_STYLE,
  ListRow,
  useTopOnSearch,
} from "@/features/how-it-works/kit/list";
import { StepHeader } from "@/features/how-it-works/kit/step-header";
import { Copy, Heading, Note } from "@/features/how-it-works/kit/text";
import {
  COUNTRIES,
  type CountryCode,
  DIAL_CODES,
} from "@/features/how-it-works/parcel/countries";
import {
  Flag,
  FlagBadge,
  FlagStack,
} from "@/features/how-it-works/parcel/flag";
import {
  KEYBOARD,
  KEYBOARD_ON_FOCUS,
  useTrayStepOptions,
  useTrayTheme,
} from "@/features/how-it-works/theme";
import { ExampleTrigger } from "@/shared/demo/example-trigger";
import { trayDemoText } from "@/shared/theme/tokens";

const CountryList = ({
  country,
  onSelect,
}: {
  country: CountryCode;
  onSelect: (country: CountryCode) => void;
}) => {
  const { next } = useTrayNavigation();
  const [query, setQuery] = useState("");
  const scrollRef = useTopOnSearch(query);
  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();

    return COUNTRIES.filter(
      ({ code, name }) =>
        `${name} ${DIAL_CODES[code]}`.toLowerCase().includes(needle) ||
        // people type US and UK, not the whole name
        needle === (code === "gb" ? "uk" : code),
    );
  }, [query]);

  return (
    <Tray.Body>
      <SearchField
        value={query}
        onChange={setQuery}
        placeholder="Search Country or Code"
      />
      <Tray.Section
        scrollable
        scrollRef={scrollRef}
        style={LIST_STYLE}
        contentContainerStyle={LIST_CONTENT_STYLE}
      >
        {results.map(({ code, name }) => (
          <ListRow
            key={code}
            title={name}
            detail={DIAL_CODES[code]}
            lead={<Flag code={code} />}
            selected={code === country}
            onPress={() => {
              onSelect(code);
              next();
            }}
          />
        ))}
        {results.length === 0 ? (
          <View style={{ paddingVertical: 20 }}>
            <Note>Nothing for “{query.trim()}”. Try the country's name.</Note>
          </View>
        ) : null}
      </Tray.Section>
    </Tray.Body>
  );
};

// the number's flag and its first digits, picked on the step before
const DialCode = ({ country }: { country: CountryCode }) => (
  <View style={{ alignItems: "center", flexDirection: "row", gap: 8 }}>
    <Flag code={country} size={26} />
    <Text
      className="font-semibold"
      style={[trayDemoText.Title3, { color: useTrayTheme().text }]}
    >
      {DIAL_CODES[country]}
    </Text>
  </View>
);

// a list as tall as a tray gets, then a short step that rises with the keyboard, a search leaves it up between the two
export const ListToKeyboardTray = () => {
  const [country, setCountry] = useState<CountryCode>("jm");
  const [phone, setPhone] = useState("");

  return (
    <Tray.Root stepOptions={useTrayStepOptions()}>
      <Tray.Trigger haptics="feedback">
        <ExampleTrigger />
      </Tray.Trigger>

      <Tray.Step key="intro">
        <StepHeader title="Text Updates" />
        <Tray.Body>
          <Tray.Section>
            <FlagStack codes={["jm", "tt", "us", "gb", "ng"]} />
            <Heading>A text at every stop</Heading>
            <Copy>
              They work on any phone in 31 countries, and the person you're
              sending to can have them too.
            </Copy>
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <Action label="Choose a Country" />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step key="country" options={KEYBOARD_ON_FOCUS}>
        <StepHeader title="Country Code" back />
        <CountryList country={country} onSelect={setCountry} />
      </Tray.Step>

      <Tray.Step
        key="phone"
        options={{ ...KEYBOARD, keyboardType: "phone-pad" }}
      >
        <StepHeader title="Phone Number" back />
        <Tray.Body>
          <Tray.Section>
            <Field
              autoFocus
              lead={<DialCode country={country} />}
              onChangeText={setPhone}
              placeholder="555 0142"
              value={phone}
            />
            <Note>
              The {DIAL_CODES[country]} is already in, so leave it out.
            </Note>
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <Action label="Turn On Texts" />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step key="ready">
        <StepHeader title="You're In" back />
        <Tray.Body>
          <Tray.Section>
            <FlagBadge code={country} icon="message.fill" />
            <Heading>The first one is on its way</Heading>
            <Copy>Reply STOP at any time to turn them off.</Copy>
            <Group>
              <Row
                label="Number"
                value={`${DIAL_CODES[country]} ${phone.trim() || "555 0142"}`}
              />
            </Group>
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <FinishAction label="Done" />
        </Tray.Footer>
      </Tray.Step>
    </Tray.Root>
  );
};
