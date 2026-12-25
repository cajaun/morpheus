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
import { KINGSTON, NEW_YORK } from "@/features/how-it-works/parcel/places";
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

const TIMES = [
  ["8:00 AM", "9:30 AM"],
  ["11:00 AM", "12:30 PM"],
  ["2:00 PM", "3:30 PM"],
  ["5:00 PM", "6:30 PM"],
] as const;

export const StepsFullScreenKeyboardTray = () => {
  const theme = useTrayTheme();
  const [days, setDays] = useState<number[]>([0, 2, 4]);
  const [time, setTime] = useState<string>("9:30 AM");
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
        <StepHeader title="Collection" />
        <Tray.Body>
          <Tray.Section>
            <Heading>Which days are you home?</Heading>
            <Copy>
              Pick as many as you like and we'll come on the first one a courier
              is free.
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
            <ScreenTitle title="Your Collection">
              We'll text you an hour before the courier is at your door.
            </ScreenTitle>
            <Route from={KINGSTON} to={NEW_YORK} />
            <WeekDays
              days={days}
              color={theme.action}
              onColor={theme.onAction}
              restColor={theme.surface}
            />
            <Group>
              <Row label="Days" value={summary} />
              <Row label="From" value={time} />
              <Row label="Parcel" value="Medium box" />
              <Row label="To pay" value="$24" />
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
              onChangeText={setName}
              placeholder="Birthday box for Jordan"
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
