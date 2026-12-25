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
import { KINGSTON, TORONTO } from "@/features/how-it-works/parcel/places";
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

const PARCELS = [
  {
    id: "papers",
    title: "Papers",
    detail: "Anything flat, up to 1 kg",
    icon: "doc.text",
  },
  { id: "box", title: "Box", detail: "Up to 20 kg", icon: "shippingbox" },
  {
    id: "suitcase",
    title: "Suitcase",
    detail: "Up to 23 kg, locked or not",
    icon: "suitcase",
  },
] as const;

const SPEEDS = [
  {
    id: "standard",
    title: "Standard",
    detail: "4 days, by road and air",
    icon: "box.truck",
  },
  {
    id: "express",
    title: "Express",
    detail: "2 days, on the next flight",
    icon: "airplane",
  },
] as const;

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

export const PersistentFooterWithKeyboardTray = () => {
  const [parcel, setParcel] = useState<(typeof PARCELS)[number]>(PARCELS[1]);
  const [speed, setSpeed] = useState<(typeof SPEEDS)[number]>(SPEEDS[0]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  return (
    <Tray.Root stepOptions={useTrayStepOptions()} footer={FOOTER}>
      <Tray.Trigger haptics="feedback">
        <ExampleTrigger />
      </Tray.Trigger>

      <Tray.Step key="parcel">
        <StepHeader title="Your Parcel" />
        <Tray.Body>
          <Tray.Section>
            <Options>
              {PARCELS.map((item) => (
                <Option
                  key={item.id}
                  icon={item.icon}
                  title={item.title}
                  detail={item.detail}
                  selected={item.id === parcel.id}
                  onPress={() => setParcel(item)}
                />
              ))}
            </Options>
          </Tray.Section>
        </Tray.Body>
      </Tray.Step>

      <Tray.Step key="speed">
        <StepHeader title="How Fast?" back />
        <Tray.Body>
          <Tray.Section>
            <Options>
              {SPEEDS.map((item) => (
                <Option
                  key={item.id}
                  icon={item.icon}
                  title={item.title}
                  detail={item.detail}
                  selected={item.id === speed.id}
                  onPress={() => setSpeed(item)}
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
              onChangeText={setName}
              placeholder="Jordan Lee"
              value={name}
            />
            <Note>
              Use the name on their ID. The courier may ask to see it.
            </Note>
          </Tray.Section>
        </Tray.Body>
      </Tray.Step>

      <Tray.Step key="review">
        <StepHeader title="Review" back />
        <Tray.Body>
          <Tray.Section>
            <Route from={KINGSTON} to={TORONTO} />
            <Group>
              <Row label="To" value={name.trim() || "Jordan Lee"} />
              <Row label="Parcel" value={parcel.title} />
              <Row label="Speed" value={speed.title} />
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
              onChangeText={setEmail}
              placeholder="jordan@example.com"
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
