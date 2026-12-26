import { useState } from "react";
import { Tray, useTrayNavigation, useTrayPages } from "react-native-morpheus";
import { ListRow } from "@/features/how-it-works/kit/list";
import { Option, Options } from "@/features/how-it-works/kit/option";
import { ScreenHeader } from "@/features/how-it-works/kit/screen-header";
import { ScreenList } from "@/features/how-it-works/kit/screen-list";
import { StepHeader } from "@/features/how-it-works/kit/step-header";
import { Copy, Heading, ScreenTitle } from "@/features/how-it-works/kit/text";
import {
  COUNTRIES,
  type CountryCode,
  countryOf,
  inDays,
} from "@/features/how-it-works/parcel/countries";
import { CountryInfo } from "@/features/how-it-works/parcel/country-info";
import {
  Flag,
  FlagBadge,
  FlagStack,
} from "@/features/how-it-works/parcel/flag";
import { Timeline } from "@/features/how-it-works/parcel/timeline";
import { FULL_SCREEN, useTrayStepOptions } from "@/features/how-it-works/theme";
import { ExampleTrigger } from "@/shared/demo/example-trigger";

const StartStep = () => {
  const { next } = useTrayNavigation();

  return (
    <Tray.Body>
      <Tray.Section>
        <FlagStack codes={["jm", "ca", "gb", "gh", "jp"]} />
        <Heading>One price to the door</Heading>
        <Copy>
          Pick a country and we'll tell you what it costs and how long it takes.
        </Copy>
        <Option
          icon="globe"
          title="Choose a Country"
          detail={`${COUNTRIES.length} to pick from`}
          onPress={next}
        />
      </Tray.Section>
    </Tray.Body>
  );
};

// the page the picked country opens, its rows are its buttons
const CountryScreen = ({ country }: { country: CountryCode }) => {
  const { next } = useTrayNavigation();
  const { backPage } = useTrayPages();
  const { days, name, price } = countryOf(country);

  return (
    <Tray.Body style={{ flex: 1 }}>
      <Tray.Section>
        <ScreenTitle title={name}>
          ${price} for the first 5 kg, from your door to theirs.
        </ScreenTitle>
        <Timeline
          moments={[
            {
              country: "jm",
              title: "Tomorrow",
              detail: "We collect it in Kingston",
            },
            {
              country,
              title: "Customs",
              detail: "Paid for and cleared by us",
            },
            {
              country,
              title: "At the Door",
              detail: `In ${inDays(days)}, by 4 PM`,
            },
          ]}
        />
        <Options>
          <Option
            icon="shippingbox"
            title="Send It There"
            detail="Takes about two minutes"
            onPress={next}
          />
          <Option
            icon="globe"
            title="Change Country"
            detail={`${COUNTRIES.length} to pick from`}
            onPress={backPage}
          />
        </Options>
      </Tray.Section>
    </Tray.Body>
  );
};

const ReadyStep = ({ country }: { country: CountryCode }) => {
  const { close } = useTrayNavigation();
  const { name } = countryOf(country);

  return (
    <Tray.Body>
      <Tray.Section>
        <FlagBadge code={country} icon="checkmark" />
        <Heading>Next stop, {name}</Heading>
        <Copy>Where should the courier pick it up?</Copy>
        <Options>
          <Option
            icon="house"
            title="At My Door"
            detail="Tomorrow, before noon"
            onPress={close}
          />
          <Option
            icon="storefront"
            title="At a Shop"
            detail="Any day until 8 PM"
            onPress={close}
          />
        </Options>
      </Tray.Section>
    </Tray.Body>
  );
};

// a page with nothing pinned to it, picking a row opens the next page
const CountriesScreen = ({
  country,
  onSelect,
}: {
  country: CountryCode;
  onSelect: (country: CountryCode) => void;
}) => {
  const { next } = useTrayNavigation();

  return (
    <ScreenList
      title="Where's it going?"
      detail="Prices are for the smallest box, from your door to theirs."
    >
      {COUNTRIES.map(({ code, days, name, price }) => (
        <ListRow
          key={code}
          title={name}
          detail={`From $${price}, ${inDays(days)}`}
          lead={<Flag code={code} />}
          selected={code === country}
          onPress={() => {
            onSelect(code);
            next();
          }}
        />
      ))}
    </ScreenList>
  );
};

export const FullScreenPickerTray = () => {
  const [country, setCountry] = useState<CountryCode>("ca");

  return (
    <Tray.Root stepOptions={useTrayStepOptions()}>
      <Tray.Trigger haptics="feedback">
        <ExampleTrigger />
      </Tray.Trigger>

      <Tray.Step key="start">
        <StepHeader title="New Parcel" />
        <StartStep />
      </Tray.Step>

      <Tray.Step key="countries" options={FULL_SCREEN}>
        <ScreenHeader progress right={<CountryInfo code={country} />} />
        <Tray.Pages>
          <Tray.Page className="flex-1">
            <CountriesScreen country={country} onSelect={setCountry} />
          </Tray.Page>
          <Tray.Page className="flex-1">
            <CountryScreen country={country} />
          </Tray.Page>
        </Tray.Pages>
      </Tray.Step>

      <Tray.Step key="ready">
        <StepHeader title="New Parcel" />
        <ReadyStep country={country} />
      </Tray.Step>
    </Tray.Root>
  );
};
