import { useState } from "react";
import type { SFSymbol } from "expo-symbols";
import { Tray, useTrayNavigation } from "react-native-morpheus";
import { Action, FinishAction } from "@/features/how-it-works/kit/actions";
import { Group, Row } from "@/features/how-it-works/kit/group";
import { Option, Options } from "@/features/how-it-works/kit/option";
import { StepHeader } from "@/features/how-it-works/kit/step-header";
import { Copy, Heading } from "@/features/how-it-works/kit/text";
import { countryOf, inDays } from "@/features/how-it-works/parcel/countries";
import { FlagBadge } from "@/features/how-it-works/parcel/flag";
import { PlaceLine } from "@/features/how-it-works/parcel/place-line";
import { KINGSTON, TOKYO } from "@/features/how-it-works/parcel/places";
import { Route } from "@/features/how-it-works/parcel/route";
import { useTrayStepOptions } from "@/features/how-it-works/theme";
import { ExampleTrigger } from "@/shared/demo/example-trigger";

const EXTRAS: readonly {
  title: string;
  detail: string;
  price: number;
  icon: SFSymbol;
}[] = [
  {
    title: "Full Cover",
    detail: "Up to $1,000, for $6",
    price: 6,
    icon: "checkmark.shield",
  },
  {
    title: "Signature",
    detail: "Only they can take it, for $3",
    price: 3,
    icon: "signature",
  },
  {
    title: "Fragile",
    detail: "Carried by hand, for $5",
    price: 5,
    icon: "wineglass",
  },
  {
    title: "Gift Wrap",
    detail: "Paper and a card, for $4",
    price: 4,
    icon: "gift",
  },
];

const SHIPPING = countryOf("jp").price;

const TIMES: readonly { title: string; detail: string; icon: SFSymbol }[] = [
  {
    title: "9 AM in Tokyo",
    detail: "7 PM the day before in Kingston",
    icon: "sunrise.fill",
  },
  {
    title: "6 PM in Tokyo",
    detail: "4 AM in Kingston",
    icon: "sunset.fill",
  },
];

// a tap on a time moves on, so this step needs no footer
const TimeStep = ({ onSelect }: { onSelect: (time: string) => void }) => {
  const { next } = useTrayNavigation();

  return (
    <Tray.Body>
      <Tray.Section>
        <Options>
          {TIMES.map((time) => (
            <Option
              key={time.title}
              lead={<FlagBadge code="jp" icon={time.icon} size={40} />}
              title={time.title}
              detail={time.detail}
              onPress={() => {
                onSelect(time.title);
                next();
              }}
            />
          ))}
        </Options>
      </Tray.Section>
    </Tray.Body>
  );
};

// the footer stays for two steps, leaves for one and is back for the last
export const ConditionalFooterTray = () => {
  const [extras, setExtras] = useState<string[]>(["Full Cover"]);
  const [time, setTime] = useState(TIMES[0]!.title);

  const extrasPrice = EXTRAS.reduce(
    (sum, { title, price }) => (extras.includes(title) ? sum + price : sum),
    0,
  );

  const toggle = (extra: string) =>
    setExtras((current) =>
      current.includes(extra)
        ? current.filter((item) => item !== extra)
        : [...current, extra],
    );

  return (
    <Tray.Root stepOptions={useTrayStepOptions()}>
      <Tray.Trigger haptics="feedback">
        <ExampleTrigger />
      </Tray.Trigger>

      <Tray.Step key="intro">
        <StepHeader title="Look After It" />
        <Tray.Body>
          <Tray.Section>
            <Route from={KINGSTON} to={TOKYO} icon="checkmark.shield" />
            <Heading>Some need more care</Heading>
            <Copy>
              Every parcel is tracked and covered up to $100. If yours is worth
              more, or breaks easily, add what it needs.
            </Copy>
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer exit="withContent">
          <Action label="See Extras" />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step key="extras">
        <StepHeader title="Extras" back />
        <Tray.Body>
          <Tray.Section>
            <PlaceLine
              code="jp"
              title="Tokyo, Japan"
              detail={`${inDays(countryOf("jp").days)} on the way`}
            />
            <Options>
              {EXTRAS.map(({ title, detail, icon }) => (
                <Option
                  key={title}
                  icon={icon}
                  title={title}
                  detail={detail}
                  selected={extras.includes(title)}
                  onPress={() => toggle(title)}
                />
              ))}
            </Options>
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer exit="withContent">
          <Action label="Continue" />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step key="time">
        <StepHeader title="Delivery Time" back />
        <TimeStep onSelect={setTime} />
      </Tray.Step>

      <Tray.Step key="review">
        <StepHeader title="Review" back />
        <Tray.Body>
          <Tray.Section>
            <Route from={KINGSTON} to={TOKYO} />
            <Heading>Ready when you are</Heading>
            <Copy>You pay when the courier has your parcel.</Copy>
            <Group>
              <Row
                label="Extras"
                value={
                  extras.length === 0
                    ? "None"
                    : extras.length === 1
                      ? extras[0]!
                      : `${extras.length} added`
                }
              />
              <Row label="Delivered" value={time} />
              <Row label="Shipping" value={`$${SHIPPING}`} />
              <Row label="Total" value={`$${SHIPPING + extrasPrice}`} strong />
            </Group>
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer exit="withContent">
          <FinishAction label="Book It" />
        </Tray.Footer>
      </Tray.Step>
    </Tray.Root>
  );
};
