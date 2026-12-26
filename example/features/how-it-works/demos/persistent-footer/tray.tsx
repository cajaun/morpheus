import { useState } from "react";
import {
  Tray,
  useTrayNavigation,
  useTrayNavigationState,
} from "react-native-morpheus";
import { Group, Row } from "@/shared/tray/group";
import { StepHeader } from "@/shared/tray/step-header";
import { Copy, Heading } from "@/shared/tray/text";
import {
  type CountryCode,
  countryOf,
  inDays,
} from "@/features/how-it-works/parcel/countries";
import { CountryOptions } from "@/features/how-it-works/parcel/country-options";
import { FlagBadge, FlagStack } from "@/features/how-it-works/parcel/flag";
import { useTrayStepOptions, useTrayTheme } from "@/shared/tray/theme";
import { DemoTrigger } from "@/shared/demo/demo-trigger";
import { CleaveButton } from "@/shared/ui/cleave-button/cleave-button";

const COUNTRIES = ["ca", "gb", "us", "br", "jp"] as const;

const ParcelFooter = () => {
  const theme = useTrayTheme();
  const { next, back, close } = useTrayNavigation();
  const { index, total } = useTrayNavigationState();

  return (
    <Tray.Footer>
      <CleaveButton
        step={index}
        totalSteps={total}
        onFinish={close}
        primaryAction={{
          backgroundColor: theme.action,
          label: index >= total - 1 ? "Book Collection" : "Continue",
          onPress: next,
          textColor: theme.onAction,
        }}
        secondaryAction={{
          backgroundColor: theme.surface,
          label: "Back",
          onPress: back,
          textColor: theme.text,
        }}
      />
    </Tray.Footer>
  );
};

const FOOTER = <ParcelFooter />;

export const PersistentFooterTray = () => {
  const [country, setCountry] = useState<CountryCode>("ca");
  const { days, name, price } = countryOf(country);

  return (
    <Tray.Root stepOptions={useTrayStepOptions()} footer={FOOTER}>
      <DemoTrigger />

      <Tray.Step key="send">
        <StepHeader title="Send a Parcel" />
        <Tray.Body>
          <Tray.Section>
            <FlagStack codes={COUNTRIES} />
            <Heading>From your door to theirs</Heading>
            <Copy>
              We collect it, take it through customs and bring it to their door.
            </Copy>
          </Tray.Section>
        </Tray.Body>
      </Tray.Step>

      <Tray.Step key="country">
        <StepHeader title="Destination" back />
        <Tray.Body>
          <Tray.Section>
            <CountryOptions
              codes={COUNTRIES}
              selected={country}
              onSelect={setCountry}
            />
          </Tray.Section>
        </Tray.Body>
      </Tray.Step>

      <Tray.Step key="ready">
        <StepHeader title="Your Parcel" back />
        <Tray.Body>
          <Tray.Section>
            <FlagBadge code={country} icon="shippingbox.fill" />
            <Heading>Off to {name}</Heading>
            <Copy>
              The courier brings the label, so you have nothing to print.
            </Copy>
            <Group>
              <Row label="At the door" value={`In ${inDays(days)}`} />
              <Row label="Total" value={`$${price}`} strong />
            </Group>
          </Tray.Section>
        </Tray.Body>
      </Tray.Step>
    </Tray.Root>
  );
};
