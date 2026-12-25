import { useState } from "react";
import { View } from "react-native";
import { Tray, useTrayNavigationState } from "react-native-morpheus";
import { Action, FinishAction } from "@/features/how-it-works/kit/actions";
import { Group, Row, SwitchRow } from "@/features/how-it-works/kit/group";
import { ScreenHeader } from "@/features/how-it-works/kit/screen-header";
import { StepHeader } from "@/features/how-it-works/kit/step-header";
import { Copy, Heading, ScreenTitle } from "@/features/how-it-works/kit/text";
import { KINGSTON, TORONTO } from "@/features/how-it-works/parcel/places";
import { Route } from "@/features/how-it-works/parcel/route";
import { FULL_SCREEN, useTrayStepOptions } from "@/features/how-it-works/theme";
import { ExampleTrigger } from "@/shared/demo/example-trigger";
import { PriceInfo } from "./price-info";
import { EXTRA_KILOGRAM, INCLUDED, SPEEDS } from "./pricing";
import { SpeedCard } from "./speed-card";
import { WeightPicker } from "./weight-picker";

// the footer walks the pages, then leaves full screen for the last tray
const PagesAction = ({ pageCount }: { pageCount: number }) => {
  const pageIndex = useTrayNavigationState((state) => state.pageIndex);
  const isLast = pageIndex === pageCount - 1;

  return <Action label={isLast ? "Book It" : "Continue"} />;
};

export const FullScreenWithPagesTray = () => {
  const [speedId, setSpeedId] = useState("standard");
  const [weight, setWeight] = useState(6);
  const [alerts, setAlerts] = useState({
    collected: false,
    moving: true,
    door: true,
  });
  const speed = SPEEDS.find(({ id }) => id === speedId)!;
  const total = speed.price + Math.max(0, weight - INCLUDED) * EXTRA_KILOGRAM;

  return (
    <Tray.Root stepOptions={useTrayStepOptions()}>
      <Tray.Trigger haptics="feedback">
        <ExampleTrigger />
      </Tray.Trigger>

      <Tray.Step key="intro">
        <StepHeader title="Book a Parcel" />
        <Tray.Body>
          <Tray.Section>
            <Route from={KINGSTON} to={TORONTO} />
            <Heading>Three questions to go</Heading>
            <Copy>
              How fast, how heavy, and when to tell you. You can change any of
              it until we collect your parcel.
            </Copy>
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <Action label="Continue" />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step key="setup" options={FULL_SCREEN}>
        <ScreenHeader progress right={<PriceInfo />} />
        <Tray.Pages>
          <Tray.Page className="flex-1">
            <Tray.Body style={{ flex: 1 }}>
              <Tray.Section>
                <ScreenTitle title="How fast?">
                  Both are tracked the whole way and covered up to $100.
                </ScreenTitle>
                <View style={{ flexDirection: "row", gap: 12 }}>
                  {SPEEDS.map((item) => (
                    <SpeedCard
                      key={item.id}
                      speed={item}
                      selected={item.id === speedId}
                      onPress={() => setSpeedId(item.id)}
                    />
                  ))}
                </View>
              </Tray.Section>
            </Tray.Body>
          </Tray.Page>

          <Tray.Page className="flex-1">
            <Tray.Body style={{ flex: 1 }}>
              <Tray.Section>
                <ScreenTitle title="How heavy?">
                  A close guess is fine. We weigh it again at your door.
                </ScreenTitle>
                <WeightPicker weight={weight} onChange={setWeight} />
              </Tray.Section>
            </Tray.Body>
          </Tray.Page>

          <Tray.Page className="flex-1">
            <Tray.Body style={{ flex: 1 }}>
              <Tray.Section>
                <ScreenTitle title="Notifications">
                  Choose what's worth a buzz while your parcel is on its way.
                </ScreenTitle>
                <Group>
                  <SwitchRow
                    label="Collected"
                    detail="When the courier has it"
                    value={alerts.collected}
                    onChange={(collected) =>
                      setAlerts((current) => ({ ...current, collected }))
                    }
                  />
                  <SwitchRow
                    label="On the Way"
                    detail="When it leaves and lands"
                    value={alerts.moving}
                    onChange={(moving) =>
                      setAlerts((current) => ({ ...current, moving }))
                    }
                  />
                  <SwitchRow
                    label="At the Door"
                    detail="When Jordan has it"
                    value={alerts.door}
                    onChange={(door) =>
                      setAlerts((current) => ({ ...current, door }))
                    }
                  />
                </Group>
              </Tray.Section>
            </Tray.Body>
          </Tray.Page>
        </Tray.Pages>
        <Tray.Footer>
          <PagesAction pageCount={3} />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step key="booked">
        <StepHeader title="You're Booked" />
        <Tray.Body>
          <Tray.Section>
            <Route from={KINGSTON} to={TORONTO} />
            <Heading>We'll take it from here</Heading>
            <Copy>
              The courier comes tomorrow between 9 AM and noon. We'll text you
              an hour before.
            </Copy>
            <Group>
              <Row label="Speed" value={`${speed.label}, ${speed.days}`} />
              <Row label="Weight" value={`${weight} kg`} />
              <Row label="Total" value={`$${total}`} strong />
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
