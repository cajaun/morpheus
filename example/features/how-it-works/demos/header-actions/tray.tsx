import { useState } from "react";
import { Tray, useTrayNavigation } from "react-native-morpheus";
import { Action, FinishAction } from "@/features/how-it-works/kit/actions";
import { Group, Row } from "@/features/how-it-works/kit/group";
import { Perk } from "@/features/how-it-works/kit/perk";
import {
  HeaderAction,
  StepHeader,
} from "@/features/how-it-works/kit/step-header";
import { Copy, Heading } from "@/features/how-it-works/kit/text";
import {
  type CountryCode,
  countryOf,
  inDays,
} from "@/features/how-it-works/parcel/countries";
import { CountryOptions } from "@/features/how-it-works/parcel/country-options";
import { FlagBadge } from "@/features/how-it-works/parcel/flag";
import { useTrayStepOptions } from "@/features/how-it-works/theme";
import { ExampleTrigger } from "@/shared/demo/example-trigger";

const DESTINATIONS = ["ca", "gb", "gh", "br"] as const;

// what each weight adds to the country's price
const WEIGHTS = [
  ["Up to 5 kg", 0],
  ["Up to 10 kg", 10],
  ["Up to 20 kg", 30],
] as const;

const CountryStep = ({
  onSelect,
}: {
  onSelect: (country: CountryCode) => void;
}) => {
  const { next } = useTrayNavigation();

  return (
    <Tray.Body>
      <Tray.Section>
        <CountryOptions
          codes={DESTINATIONS}
          onSelect={(code) => {
            onSelect(code);
            next();
          }}
        />
      </Tray.Section>
    </Tray.Body>
  );
};

// the right button steps on to the rules, back from there returns to the prices
const RulesAction = () => {
  const { next } = useTrayNavigation();

  return <HeaderAction icon="info" label="What can't go" onPress={next} />;
};

const BackAction = () => {
  const { back } = useTrayNavigation();

  return <Action label="Got It" onPress={back} />;
};

// the header holds back on the left and an action of the step's own on the right
export const HeaderActionsTray = () => {
  const [country, setCountry] = useState<CountryCode>("ca");
  const { days, name, price } = countryOf(country);

  return (
    <Tray.Root stepOptions={useTrayStepOptions()}>
      <Tray.Trigger haptics="feedback">
        <ExampleTrigger />
      </Tray.Trigger>

      <Tray.Step key="country">
        <StepHeader title="Price Guide" />
        <CountryStep onSelect={setCountry} />
      </Tray.Step>

      <Tray.Step key="prices">
        <StepHeader title="Prices" back right={<RulesAction />} />
        <Tray.Body>
          <Tray.Section>
            <FlagBadge code={country} icon="scalemass.fill" />
            <Heading>{name}, by weight</Heading>
            <Copy>All of them get there in {inDays(days)}.</Copy>
            <Group>
              {WEIGHTS.map(([label, extra]) => (
                <Row key={label} label={label} value={`$${price + extra}`} />
              ))}
            </Group>
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer exit="withContent">
          <FinishAction label="Send a Parcel" />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step key="rules">
        <StepHeader title="What Can't Go" back />
        <Tray.Body>
          <Tray.Section>
            <FlagBadge code={country} icon="xmark" />
            <Heading>Leave these at home</Heading>
            <Copy>Customs in {name} turns back a parcel with any of them.</Copy>
            <Perk icon="battery.100" title="Loose batteries" />
            <Perk icon="flame" title="Perfume and sprays" />
            <Perk icon="carrot" title="Fresh food and plants" />
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <BackAction />
        </Tray.Footer>
      </Tray.Step>
    </Tray.Root>
  );
};
