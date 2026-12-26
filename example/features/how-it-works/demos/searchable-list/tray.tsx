import { useMemo, useState } from "react";
import { View } from "react-native";
import { Tray } from "react-native-morpheus";
import { Action, FinishAction } from "@/features/how-it-works/kit/actions";
import { SearchField } from "@/features/how-it-works/kit/fields";
import { Group, Row } from "@/features/how-it-works/kit/group";
import {
  LIST_CONTENT_STYLE,
  LIST_STYLE,
  ListRow,
  useTopOnSearch,
} from "@/features/how-it-works/kit/list";
import { Perk } from "@/features/how-it-works/kit/perk";
import { StepHeader } from "@/features/how-it-works/kit/step-header";
import { Copy, Heading, Note } from "@/features/how-it-works/kit/text";
import { Flag, FlagBadge } from "@/features/how-it-works/parcel/flag";
import { PlaceLine } from "@/features/how-it-works/parcel/place-line";
import {
  KEYBOARD_ON_FOCUS,
  useTrayStepOptions,
} from "@/features/how-it-works/theme";
import { ExampleTrigger } from "@/shared/demo/example-trigger";

const CITIES = [
  ["Amsterdam", "Netherlands", "nl"],
  ["Austin", "United States", "us"],
  ["Barcelona", "Spain", "es"],
  ["Berlin", "Germany", "de"],
  ["Bridgetown", "Barbados", "bb"],
  ["Cape Town", "South Africa", "za"],
  ["Chicago", "United States", "us"],
  ["Copenhagen", "Denmark", "dk"],
  ["Dublin", "Ireland", "ie"],
  ["Kingston", "Jamaica", "jm"],
  ["Lagos", "Nigeria", "ng"],
  ["Lisbon", "Portugal", "pt"],
  ["London", "United Kingdom", "gb"],
  ["Melbourne", "Australia", "au"],
  ["Mexico City", "Mexico", "mx"],
  ["Montego Bay", "Jamaica", "jm"],
  ["Montreal", "Canada", "ca"],
  ["Mumbai", "India", "in"],
  ["Nairobi", "Kenya", "ke"],
  ["New York", "United States", "us"],
  ["Paris", "France", "fr"],
  ["Port of Spain", "Trinidad and Tobago", "tt"],
  ["São Paulo", "Brazil", "br"],
  ["Seoul", "South Korea", "kr"],
  ["Tokyo", "Japan", "jp"],
  ["Toronto", "Canada", "ca"],
] as const;

const SHOPS = [
  ["Corner Store", "200 m"],
  ["Post Office", "450 m"],
  ["Station Kiosk", "1.1 km"],
] as const;

const CityList = ({
  city,
  onSelect,
}: {
  city: string;
  onSelect: (city: string) => void;
}) => {
  const [query, setQuery] = useState("");
  const scrollRef = useTopOnSearch(query);
  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();

    return CITIES.filter(([name, country]) =>
      `${name} ${country}`.toLowerCase().includes(needle),
    );
  }, [query]);

  return (
    <Tray.Body>
      <SearchField
        value={query}
        onChange={setQuery}
        placeholder="Search Cities"
      />
      <Tray.Section
        scrollable
        scrollRef={scrollRef}
        style={LIST_STYLE}
        contentContainerStyle={LIST_CONTENT_STYLE}
      >
        {results.map(([name, country, code]) => (
          <ListRow
            key={name}
            title={name}
            detail={country}
            lead={<Flag code={code} />}
            selected={name === city}
            onPress={() => onSelect(name)}
          />
        ))}
        {results.length === 0 ? (
          <View style={{ paddingVertical: 20 }}>
            <Note>Nothing for “{query.trim()}”. Try a bigger city.</Note>
          </View>
        ) : null}
      </Tray.Section>
    </Tray.Body>
  );
};

// the list gets shorter while the keyboard is up and the footer stays above it
export const SearchableListTray = () => {
  const [city, setCity] = useState("Kingston");
  const [, countryName, country] = CITIES.find(([name]) => name === city)!;

  return (
    <Tray.Root stepOptions={useTrayStepOptions()}>
      <Tray.Trigger haptics="feedback">
        <ExampleTrigger />
      </Tray.Trigger>

      <Tray.Step key="intro">
        <StepHeader title="Drop-off" />
        <Tray.Body>
          <Tray.Section>
            <FlagBadge code={country} icon="storefront.fill" />
            <Heading>Drop it off nearby</Heading>
            <Copy>
              Hand your parcel over the counter any day until 8 PM. They print
              the label and give you a receipt.
            </Copy>
            <Perk icon="storefront" title="No queue for parcels" />
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <Action label="Choose a City" />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step key="city" options={KEYBOARD_ON_FOCUS}>
        <StepHeader title="Choose a City" back />
        <CityList city={city} onSelect={setCity} />
        <Tray.Footer>
          <Action label="Find Shops" />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step key="shops">
        <StepHeader title="Shops" back />
        <Tray.Body>
          <Tray.Section>
            <PlaceLine code={country} title={city} detail={countryName} />
            <Copy>
              All three take parcels until 8 PM, every day of the week.
            </Copy>
            <Group>
              {SHOPS.map(([shop, distance]) => (
                <Row key={shop} label={shop} value={distance} />
              ))}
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
