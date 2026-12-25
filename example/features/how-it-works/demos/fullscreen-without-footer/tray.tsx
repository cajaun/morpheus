import { useState } from "react";
import { Tray, useTrayNavigation } from "react-native-morpheus";
import { ListRow } from "@/features/how-it-works/kit/list";
import { Option, Options } from "@/features/how-it-works/kit/option";
import { ScreenHeader } from "@/features/how-it-works/kit/screen-header";
import { ScreenList } from "@/features/how-it-works/kit/screen-list";
import { StepHeader } from "@/features/how-it-works/kit/step-header";
import { Copy, Heading } from "@/features/how-it-works/kit/text";
import {
  COUNTRIES,
  type CountryCode,
} from "@/features/how-it-works/parcel/countries";
import { Flag } from "@/features/how-it-works/parcel/flag";
import { FULL_SCREEN, useTrayStepOptions } from "@/features/how-it-works/theme";
import { ExampleTrigger } from "@/shared/demo/example-trigger";

const inDays = (days: number) => `${days} ${days === 1 ? "day" : "days"}`;

const CountryStep = ({ country }: { country: CountryCode }) => {
  const { close, next } = useTrayNavigation();
  const { days, name, price } = COUNTRIES.find(({ code }) => code === country)!;

  return (
    <Tray.Body>
      <Tray.Section>
        <Flag code={country} size={72} />
        <Heading>{name}</Heading>
        <Copy>
          From ${price}, and at their door in {inDays(days)}. Customs is
          included.
        </Copy>
        <Options>
          <Option
            icon="globe"
            title="Change Country"
            detail={`${COUNTRIES.length} to pick from`}
            onPress={next}
          />
          <Option
            icon="shippingbox"
            title="Send It There"
            detail="Takes about two minutes"
            onPress={close}
          />
        </Options>
      </Tray.Section>
    </Tray.Body>
  );
};

// a page with nothing pinned to it, picking a row is what takes you back to the tray
const CountriesScreen = ({
  country,
  onSelect,
}: {
  country: CountryCode;
  onSelect: (country: CountryCode) => void;
}) => {
  const { requestClose } = useTrayNavigation();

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
            requestClose();
          }}
        />
      ))}
    </ScreenList>
  );
};

export const FullScreenWithoutFooterTray = () => {
  const [country, setCountry] = useState<CountryCode>("ca");

  return (
    <Tray.Root stepOptions={useTrayStepOptions()}>
      <Tray.Trigger haptics="feedback">
        <ExampleTrigger />
      </Tray.Trigger>

      <Tray.Step key="country">
        <StepHeader title="Sending To" />
        <CountryStep country={country} />
      </Tray.Step>

      <Tray.Step key="countries" options={FULL_SCREEN}>
        <ScreenHeader />
        <CountriesScreen country={country} onSelect={setCountry} />
      </Tray.Step>
    </Tray.Root>
  );
};
