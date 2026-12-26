import { useState } from "react";
import { Tray, useTrayNavigation } from "react-native-morpheus";
import { Action, FinishAction } from "@/features/how-it-works/kit/actions";
import { Group, Row } from "@/features/how-it-works/kit/group";
import { Option, Options } from "@/features/how-it-works/kit/option";
import { Perk } from "@/features/how-it-works/kit/perk";
import { ScreenHeader } from "@/features/how-it-works/kit/screen-header";
import { StepHeader } from "@/features/how-it-works/kit/step-header";
import { Copy, Heading, ScreenTitle } from "@/features/how-it-works/kit/text";
import { FlagBadge } from "@/features/how-it-works/parcel/flag";
import { KINGSTON, TORONTO } from "@/features/how-it-works/parcel/places";
import { Route } from "@/features/how-it-works/parcel/route";
import { Timeline } from "@/features/how-it-works/parcel/timeline";
import { FULL_SCREEN, useTrayStepOptions } from "@/features/how-it-works/theme";
import { ExampleTrigger } from "@/shared/demo/example-trigger";

const SPEEDS = [
  {
    id: "standard",
    title: "Standard",
    detail: "4 days, $24",
    icon: "box.truck",
    price: "$24",
    days: 4,
    customs: "Day 3",
  },
  {
    id: "express",
    title: "Express",
    detail: "2 days, $41",
    icon: "airplane",
    price: "$41",
    days: 2,
    customs: "Day 2, morning",
  },
] as const;

type Speed = (typeof SPEEDS)[number];

const SpeedStep = ({
  speed,
  onSelect,
}: {
  speed: Speed;
  onSelect: (speed: Speed) => void;
}) => {
  const { close } = useTrayNavigation();

  return (
    <Tray.Body>
      <Tray.Section>
        <Options>
          {SPEEDS.map((item) => (
            <Option
              key={item.id}
              lead={<FlagBadge code="ca" icon={item.icon} size={40} />}
              title={item.title}
              detail={item.detail}
              selected={item.id === speed.id}
              onPress={() => {
                onSelect(item);
                close();
              }}
            />
          ))}
        </Options>
      </Tray.Section>
    </Tray.Body>
  );
};

export const NestedTray = () => {
  const [speed, setSpeed] = useState<Speed>(SPEEDS[0]);
  const stepOptions = useTrayStepOptions();

  return (
    <Tray.Root stepOptions={stepOptions}>
      <Tray.Trigger haptics="feedback">
        <ExampleTrigger />
      </Tray.Trigger>

      <Tray.Step key="quote">
        <StepHeader title="Your Quote" />
        <Tray.Body>
          <Tray.Section>
            <Route from={KINGSTON} to={TORONTO} />
            <Heading>$24 to Toronto</Heading>
            <Copy>
              That's the whole price for a medium box, with customs and delivery
              to the door.
            </Copy>
            <Perk icon="house" title="Collected from your door" />
            <Perk icon="checkmark.shield" title="Covered up to $100" />
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <Action label="See the Journey" />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step key="journey" options={FULL_SCREEN}>
        <ScreenHeader />
        <Tray.Body style={{ flex: 1 }}>
          <Tray.Section>
            <ScreenTitle title={`There in ${speed.days} days`}>
              From your door in Kingston to Jordan's in Toronto.
            </ScreenTitle>
            <Timeline
              moments={[
                {
                  country: "jm",
                  title: "Day 1",
                  detail: "We collect it from you",
                },
                {
                  country: "ca",
                  title: speed.customs,
                  detail: "It clears customs in Toronto",
                },
                {
                  country: "ca",
                  title: `Day ${speed.days}`,
                  detail: "Jordan has it by 4 PM",
                },
              ]}
            />
            <Group>
              {/* a regular tray of its own that opens over the page */}
              <Tray.Nested stepOptions={stepOptions}>
                <Tray.Step key="speed">
                  <StepHeader title="Delivery Speed" />
                  <SpeedStep speed={speed} onSelect={setSpeed} />
                </Tray.Step>
                <Row label="Speed" value={speed.title} changes />
              </Tray.Nested>
              <Row label="Total" value={speed.price} strong />
            </Group>
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <Action label="Book It" />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step key="booked">
        <StepHeader title="You're Booked" />
        <Tray.Body>
          <Tray.Section>
            <Route from={KINGSTON} to={TORONTO} icon="checkmark" />
            <Heading>There in {speed.days} days</Heading>
            <Copy>
              The courier comes tomorrow between 9 AM and noon. Have it packed
              and taped by then.
            </Copy>
            <Group>
              <Row label="Speed" value={speed.title} />
              <Row label="Total" value={speed.price} strong />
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
