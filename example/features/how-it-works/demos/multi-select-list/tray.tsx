import { useState } from "react";
import { Tray, useTrayNavigation } from "react-native-morpheus";
import { Action, FinishAction } from "@/features/how-it-works/kit/actions";
import {
  LIST_CONTENT_STYLE,
  LIST_STYLE,
  ListRow,
} from "@/features/how-it-works/kit/list";
import { Option, Options } from "@/features/how-it-works/kit/option";
import { StepHeader } from "@/features/how-it-works/kit/step-header";
import { Copy, Heading } from "@/features/how-it-works/kit/text";
import {
  COUNTRIES,
  type CountryCode,
  inDays,
} from "@/features/how-it-works/parcel/countries";
import { Flag, FlagStack } from "@/features/how-it-works/parcel/flag";
import { PlaceLine } from "@/features/how-it-works/parcel/place-line";
import { useTrayStepOptions } from "@/features/how-it-works/theme";
import { ExampleTrigger } from "@/shared/demo/example-trigger";

const StartStep = () => {
  const { close, next } = useTrayNavigation();

  return (
    <Tray.Body>
      <Tray.Section>
        <FlagStack codes={["ca", "gb", "us", "br", "jp"]} />
        <Heading>See prices side by side</Heading>
        <Copy>
          Sending to more than one place? Pick them all and we'll price them
          together.
        </Copy>
        <Options>
          <Option
            icon="clock.arrow.circlepath"
            title="Canada Again"
            detail="From $24, same as last time"
            onPress={close}
          />
          <Option
            icon="globe"
            title="Choose Countries"
            detail="31 to pick from"
            onPress={next}
          />
        </Options>
      </Tray.Section>
    </Tray.Body>
  );
};

// the list runs on under the footer and fades into it, the prices after it are as tall as what was picked
export const MultiSelectListTray = () => {
  const [selected, setSelected] = useState<CountryCode[]>(["ca", "gb"]);

  // nothing picked shows them all
  const priced = COUNTRIES.filter(
    ({ code }) => selected.length === 0 || selected.includes(code),
  );

  const toggle = (code: CountryCode) =>
    setSelected((current) =>
      current.includes(code)
        ? current.filter((item) => item !== code)
        : [...current, code],
    );

  return (
    <Tray.Root stepOptions={useTrayStepOptions()}>
      <Tray.Trigger haptics="feedback">
        <ExampleTrigger />
      </Tray.Trigger>

      <Tray.Step key="start">
        <StepHeader title="Prices" />
        <StartStep />
      </Tray.Step>

      <Tray.Step key="countries">
        <StepHeader title="Countries" back />
        <Tray.Body>
          <Tray.Section
            scrollable
            style={LIST_STYLE}
            contentContainerStyle={LIST_CONTENT_STYLE}
          >
            {COUNTRIES.map(({ code, name, price, days }) => (
              <ListRow
                key={code}
                title={name}
                detail={`From $${price}, ${inDays(days)}`}
                lead={<Flag code={code} />}
                selected={selected.includes(code)}
                onPress={() => toggle(code)}
              />
            ))}
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer exit="withContent">
          <Action
            label={
              selected.length === 0
                ? "See All Prices"
                : selected.length === 1
                  ? "See 1 Price"
                  : `See ${selected.length} Prices`
            }
          />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step key="prices">
        <StepHeader title="Side by Side" back />
        <Tray.Body>
          <Tray.Section
            scrollable
            contentContainerStyle={{ gap: 20, paddingTop: 22 }}
          >
            {priced.map(({ code, days, name, price }) => (
              <PlaceLine
                key={code}
                code={code}
                title={name}
                detail={`At the door in ${inDays(days)}`}
                value={`$${price}`}
              />
            ))}
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer exit="withContent">
          <FinishAction label="Done" />
        </Tray.Footer>
      </Tray.Step>
    </Tray.Root>
  );
};
