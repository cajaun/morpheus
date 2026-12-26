import { useState } from "react";
import { Tray, useTrayNavigation } from "react-native-morpheus";
import { Group, Row } from "@/features/how-it-works/kit/group";
import {
  LIST_CONTENT_STYLE,
  LIST_STYLE,
  ListRow,
} from "@/features/how-it-works/kit/list";
import { StepHeader } from "@/features/how-it-works/kit/step-header";
import { Copy, Heading } from "@/features/how-it-works/kit/text";
import {
  COUNTRIES,
  type CountryCode,
  countryOf,
  DIAL_CODES,
  inDays,
} from "@/features/how-it-works/parcel/countries";
import { Flag, FlagBadge } from "@/features/how-it-works/parcel/flag";
import { useTrayStepOptions } from "@/features/how-it-works/theme";
import { ExampleTrigger } from "@/shared/demo/example-trigger";

// no height anywhere, the tray stops at its limit and the list scrolls from there
const CountryList = ({
  country,
  onSelect,
}: {
  country: CountryCode;
  onSelect: (country: CountryCode) => void;
}) => {
  const { next } = useTrayNavigation();

  return (
    <Tray.Body>
      <Tray.Section
        scrollable
        style={LIST_STYLE}
        contentContainerStyle={LIST_CONTENT_STYLE}
      >
        {COUNTRIES.map(({ code, name }) => (
          <ListRow
            key={code}
            title={name}
            lead={<Flag code={code} />}
            selected={code === country}
            onPress={() => {
              onSelect(code);
              next();
            }}
          />
        ))}
      </Tray.Section>
    </Tray.Body>
  );
};

export const ScrollableListTray = () => {
  const [country, setCountry] = useState<CountryCode>("ca");
  const { days, name, price } = countryOf(country);

  return (
    <Tray.Root stepOptions={useTrayStepOptions()}>
      <Tray.Trigger haptics="feedback">
        <ExampleTrigger />
      </Tray.Trigger>

      <Tray.Step key="countries">
        <StepHeader title="Where's It Going?" />
        <CountryList country={country} onSelect={setCountry} />
      </Tray.Step>

      <Tray.Step key="country">
        <StepHeader title="Good to Know" back />
        <Tray.Body>
          <Tray.Section>
            <FlagBadge code={country} icon="airplane" />
            <Heading>Sending to {name}</Heading>
            <Copy>The price is for the first 5 kg, with customs included.</Copy>
            <Group>
              <Row label="Price" value={`From $${price}`} />
              <Row label="At the door" value={`In ${inDays(days)}`} />
              <Row label="Phone numbers" value={DIAL_CODES[country]} />
            </Group>
          </Tray.Section>
        </Tray.Body>
      </Tray.Step>
    </Tray.Root>
  );
};
