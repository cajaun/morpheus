import { useState } from "react";
import { Tray, useTrayNavigation } from "react-native-morpheus";
import { Action, FinishAction } from "@/shared/tray/actions";
import { Group, Row } from "@/shared/tray/group";
import { Option, Options } from "@/shared/tray/option";
import { StepHeader } from "@/shared/tray/step-header";
import { Copy, Heading } from "@/shared/tray/text";
import { countryOf, inDays } from "@/features/how-it-works/parcel/countries";
import { CountryOptions } from "@/features/how-it-works/parcel/country-options";
import { Flag, FlagBadge } from "@/features/how-it-works/parcel/flag";
import { KINGSTON } from "@/features/how-it-works/parcel/places";
import { Route } from "@/features/how-it-works/parcel/route";
import { useTrayStepOptions } from "@/shared/tray/theme";
import { DemoTrigger } from "@/shared/demo/demo-trigger";

const CITIES = {
  ca: [
    ["Toronto", 0],
    ["Montreal", 0],
    ["Ottawa", 1],
    ["Calgary", 1],
    ["Vancouver", 2],
  ],
  gb: [
    ["London", 0],
    ["Birmingham", 1],
    ["Manchester", 1],
    ["Bristol", 1],
    ["Glasgow", 2],
  ],
  br: [
    ["São Paulo", 0],
    ["Rio de Janeiro", 0],
    ["Brasília", 1],
    ["Salvador", 1],
    ["Recife", 2],
  ],
} as const;

type Destination = keyof typeof CITIES;

const DESTINATIONS = ["ca", "gb", "br"] as const;

const CountryStep = ({
  onSelect,
}: {
  onSelect: (country: Destination) => void;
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

const CityStep = ({
  country,
  onSelect,
}: {
  country: Destination;
  onSelect: (city: number) => void;
}) => {
  const { next } = useTrayNavigation();

  return (
    <Tray.Body>
      <Tray.Section>
        <Options>
          {CITIES[country].map(([city, extra], index) => (
            <Option
              key={city}
              lead={<Flag code={country} />}
              title={city}
              detail={`At the door in ${inDays(countryOf(country).days + extra)}`}
              onPress={() => {
                onSelect(index);
                next();
              }}
            />
          ))}
        </Options>
      </Tray.Section>
    </Tray.Body>
  );
};

export const FooterEntranceTray = () => {
  const [country, setCountry] = useState<Destination>("ca");
  const [cityIndex, setCityIndex] = useState(0);
  const { days, name, price } = countryOf(country);
  const [city, extra] = CITIES[country][cityIndex]!;

  return (
    <Tray.Root stepOptions={useTrayStepOptions()}>
      <DemoTrigger />

      <Tray.Step key="country">
        <StepHeader title="Destination" />
        <CountryStep onSelect={setCountry} />
      </Tray.Step>

      <Tray.Step key="city">
        <StepHeader title="Pick a City" back />
        <CityStep country={country} onSelect={setCityIndex} />
      </Tray.Step>

      <Tray.Step key="customs">
        <StepHeader title="Customs" back />
        <Tray.Body>
          <Tray.Section>
            <FlagBadge code={country} icon="doc.text.fill" />
            <Heading>{name} wants a list</Heading>
            <Copy>
              Tell the courier what's inside and what it's worth. They write it
              down for you at the door.
            </Copy>
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <Action label="Continue" />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step key="booked">
        <StepHeader title="You're Booked" back />
        <Tray.Body>
          <Tray.Section>
            <Route from={KINGSTON} to={{ code: country, city }} />
            <Heading>See you tomorrow</Heading>
            <Copy>We'll text you an hour before we come.</Copy>
            <Group>
              <Row label="At the door" value={`In ${inDays(days + extra)}`} />
              <Row label="Total" value={`$${price}`} strong />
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
