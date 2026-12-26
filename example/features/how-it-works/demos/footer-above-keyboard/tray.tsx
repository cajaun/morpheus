import { useState } from "react";
import {
  Tray,
  useTrayNavigation,
  useTrayNavigationState,
} from "react-native-morpheus";
import { Action } from "@/features/how-it-works/kit/actions";
import { Field } from "@/features/how-it-works/kit/fields";
import { Group, Row } from "@/features/how-it-works/kit/group";
import { Option, Options } from "@/features/how-it-works/kit/option";
import { StepHeader } from "@/features/how-it-works/kit/step-header";
import { Note } from "@/features/how-it-works/kit/text";
import { countryOf, inDays } from "@/features/how-it-works/parcel/countries";
import { CountryOptions } from "@/features/how-it-works/parcel/country-options";
import { Flag, FlagBadge } from "@/features/how-it-works/parcel/flag";
import { KINGSTON } from "@/features/how-it-works/parcel/places";
import { Route } from "@/features/how-it-works/parcel/route";
import { KEYBOARD, useTrayStepOptions } from "@/features/how-it-works/theme";
import { ExampleTrigger } from "@/shared/demo/example-trigger";

const LABELS = [
  "Continue",
  "Continue",
  "Review",
  "Book It",
  "Send Link",
] as const;

const PEOPLE = {
  ca: { name: "Jordan Lee", city: "Toronto" },
  gb: { name: "Priya Shah", city: "London" },
  jp: { name: "Yuki Tanaka", city: "Tokyo" },
} as const;

type Destination = keyof typeof PEOPLE;

const DESTINATIONS = ["ca", "gb", "jp"] as const;

// express halves the days and adds a flat price
const EXPRESS_PRICE = 17;

const speedsTo = (country: Destination) => {
  const { days, price } = countryOf(country);

  return [
    { title: "Standard", days, price, icon: "box.truck.fill" },
    {
      title: "Express",
      days: Math.ceil(days / 2),
      price: price + EXPRESS_PRICE,
      icon: "airplane",
    },
  ] as const;
};

// one footer on the root, it rides up and down with the keyboard between steps
const BookingFooter = () => {
  const { close, next } = useTrayNavigation();
  const { index, total } = useTrayNavigationState();

  return (
    <Tray.Footer>
      <Action
        label={LABELS[index] ?? "Continue"}
        onPress={index >= total - 1 ? close : next}
      />
    </Tray.Footer>
  );
};

const FOOTER = <BookingFooter />;

export const FooterAboveKeyboardTray = () => {
  const [country, setCountry] = useState<Destination>("ca");
  const [speedIndex, setSpeedIndex] = useState(0);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const person = PEOPLE[country];
  const speeds = speedsTo(country);
  const speed = speeds[speedIndex]!;

  return (
    <Tray.Root stepOptions={useTrayStepOptions()} footer={FOOTER}>
      <Tray.Trigger haptics="feedback">
        <ExampleTrigger />
      </Tray.Trigger>

      <Tray.Step key="country">
        <StepHeader title="Where To?" />
        <Tray.Body>
          <Tray.Section>
            <CountryOptions
              codes={DESTINATIONS}
              selected={country}
              onSelect={setCountry}
            />
          </Tray.Section>
        </Tray.Body>
      </Tray.Step>

      <Tray.Step key="speed">
        <StepHeader title="How Fast?" back />
        <Tray.Body>
          <Tray.Section>
            <Options>
              {speeds.map((item, index) => (
                <Option
                  key={item.title}
                  lead={<FlagBadge code={country} icon={item.icon} size={40} />}
                  title={item.title}
                  detail={`${inDays(item.days)}, $${item.price}`}
                  selected={index === speedIndex}
                  onPress={() => setSpeedIndex(index)}
                />
              ))}
            </Options>
          </Tray.Section>
        </Tray.Body>
      </Tray.Step>

      <Tray.Step key="name" options={{ ...KEYBOARD, keyboardType: "default" }}>
        <StepHeader title="Who's It For?" back />
        <Tray.Body>
          <Tray.Section>
            <Field
              autoCapitalize="words"
              autoFocus
              lead={<Flag code={country} size={26} />}
              onChangeText={setName}
              placeholder={person.name}
              value={name}
            />
            <Note>
              Use the name on their ID. The courier in {person.city} may ask to
              see it.
            </Note>
          </Tray.Section>
        </Tray.Body>
      </Tray.Step>

      <Tray.Step key="review">
        <StepHeader title="Review" back />
        <Tray.Body>
          <Tray.Section>
            <Route from={KINGSTON} to={{ code: country, city: person.city }} />
            <Group>
              <Row label="To" value={name.trim() || person.name} />
              <Row label="At the door" value={`In ${inDays(speed.days)}`} />
              <Row label="Total" value={`$${speed.price}`} strong />
            </Group>
          </Tray.Section>
        </Tray.Body>
      </Tray.Step>

      <Tray.Step
        key="share"
        options={{ ...KEYBOARD, keyboardType: "email-address" }}
      >
        <StepHeader title="Share Tracking" back />
        <Tray.Body>
          <Tray.Section>
            <Field
              autoCapitalize="none"
              autoFocus
              lead={<Flag code={country} size={26} />}
              onChangeText={setEmail}
              placeholder={`${person.name.split(" ")[0]!.toLowerCase()}@example.com`}
              value={email}
            />
            <Note>
              They get a link that shows where it is, without the price.
            </Note>
          </Tray.Section>
        </Tray.Body>
      </Tray.Step>
    </Tray.Root>
  );
};
