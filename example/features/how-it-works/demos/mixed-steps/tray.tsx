import { useState } from "react";
import { View } from "react-native";
import { Tray } from "react-native-morpheus";
import { Action, FinishAction } from "@/features/how-it-works/kit/actions";
import { Field } from "@/features/how-it-works/kit/fields";
import { Group, Row } from "@/features/how-it-works/kit/group";
import { ScreenHeader } from "@/features/how-it-works/kit/screen-header";
import { StepHeader } from "@/features/how-it-works/kit/step-header";
import {
  Copy,
  Heading,
  Note,
  ScreenTitle,
} from "@/features/how-it-works/kit/text";
import { countryOf } from "@/features/how-it-works/parcel/countries";
import { Flag, FlagBadge, FlagNote } from "@/features/how-it-works/parcel/flag";
import { ACCRA, KINGSTON } from "@/features/how-it-works/parcel/places";
import { Route } from "@/features/how-it-works/parcel/route";
import {
  FULL_SCREEN,
  KEYBOARD,
  useTrayStepOptions,
  useTrayTheme,
} from "@/features/how-it-works/theme";
import { ExampleTrigger } from "@/shared/demo/example-trigger";
import { TimeSlot } from "./time-slot";
import { WeekDays } from "./week-days";

// Accra is five hours ahead of Kingston all year
const TIMES = [
  ["8:00 AM", "9:30 AM"],
  ["11:00 AM", "12:30 PM"],
  ["2:00 PM", "3:30 PM"],
  ["5:00 PM", "6:30 PM"],
] as const;

const IN_KINGSTON: Record<(typeof TIMES)[number][number], string> = {
  "8:00 AM": "3:00 AM",
  "9:30 AM": "4:30 AM",
  "11:00 AM": "6:00 AM",
  "12:30 PM": "7:30 AM",
  "2:00 PM": "9:00 AM",
  "3:30 PM": "10:30 AM",
  "5:00 PM": "noon",
  "6:30 PM": "1:30 PM",
};

export const MixedStepsTray = () => {
  const theme = useTrayTheme();
  const [days, setDays] = useState<number[]>([0, 2, 4]);
  const [time, setTime] = useState<keyof typeof IN_KINGSTON>("9:30 AM");
  const [name, setName] = useState("");
  const summary =
    days.length === 0 || days.length === 7
      ? "Any day"
      : `${days.length} ${days.length === 1 ? "day" : "days"} to choose from`;

  const toggle = (day: number) =>
    setDays((current) =>
      current.includes(day)
        ? current.filter((item) => item !== day)
        : [...current, day],
    );

  return (
    <Tray.Root stepOptions={useTrayStepOptions()}>
      <Tray.Trigger haptics="feedback">
        <ExampleTrigger />
      </Tray.Trigger>

      <Tray.Step key="days">
        <StepHeader title="Delivery" />
        <Tray.Body>
          <Tray.Section>
            <FlagBadge code="gh" icon="house.fill" />
            <Heading>Which days is Kofi home?</Heading>
            <Copy>
              Pick as many as you like. The courier in Accra takes the first one
              that works.
            </Copy>
            <View style={{ paddingTop: 6 }}>
              <WeekDays
                days={days}
                onToggle={toggle}
                color={theme.action}
                onColor={theme.onAction}
                restColor={theme.surface}
              />
            </View>
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <Action label="Continue" />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step key="time">
        <StepHeader title="From What Time?" back />
        <Tray.Body>
          <Tray.Section style={{ gap: 10 }}>
            {TIMES.map((row) => (
              <View key={row[0]} style={{ flexDirection: "row", gap: 10 }}>
                {row.map((item) => (
                  <TimeSlot
                    key={item}
                    time={item}
                    selected={item === time}
                    onPress={() => setTime(item)}
                  />
                ))}
              </View>
            ))}
            <FlagNote code="gh">
              {time} in Accra is {IN_KINGSTON[time]} in Kingston.
            </FlagNote>
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <Action label="See the Details" />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step key="details" options={FULL_SCREEN}>
        <ScreenHeader />
        <Tray.Body style={{ flex: 1 }}>
          <Tray.Section>
            <ScreenTitle title="Your Delivery">
              Kofi gets a text an hour before the courier is at the door.
            </ScreenTitle>
            <Route from={KINGSTON} to={ACCRA} />
            <WeekDays
              days={days}
              color={theme.action}
              onColor={theme.onAction}
              restColor={theme.surface}
            />
            <Group>
              <Row label="Days" value={summary} />
              <Row label="In Accra" value={`From ${time}`} />
              <Row label="In Kingston" value={`From ${IN_KINGSTON[time]}`} />
              <Row label="To pay" value={`$${countryOf("gh").price}`} />
            </Group>
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <Action label="Looks Good" />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step key="name" options={KEYBOARD}>
        <StepHeader title="Name This Parcel" back />
        <Tray.Body>
          <Tray.Section>
            <Field
              autoCapitalize="sentences"
              autoFocus
              lead={<Flag code="gh" size={26} />}
              onChangeText={setName}
              placeholder="Birthday box for Kofi"
              value={name}
            />
            <Note>Only you see it. It helps when you send more than one.</Note>
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <FinishAction
            label={name.trim() ? "Save and Book" : "Skip and Book"}
          />
        </Tray.Footer>
      </Tray.Step>
    </Tray.Root>
  );
};
