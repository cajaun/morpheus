import { useState } from "react";
import { Tray } from "react-native-morpheus";
import { countryOf, inDays } from "@/features/how-it-works/parcel/countries";
import { CountryInfo } from "@/features/how-it-works/parcel/country-info";
import { CountryOptions } from "@/features/how-it-works/parcel/country-options";
import { Flag, FlagBadge } from "@/features/how-it-works/parcel/flag";
import { DemoTrigger } from "@/shared/demo/demo-trigger";
import { Action, FinishAction } from "@/shared/tray/actions";
import { Field } from "@/shared/tray/fields";
import { Group, Row } from "@/shared/tray/group";
import { OnShow } from "@/shared/tray/on-show";
import { PagesAction } from "@/shared/tray/pages-action";
import { ScreenHeader } from "@/shared/tray/screen-header";
import { StepHeader } from "@/shared/tray/step-header";
import { Copy, Heading, Note } from "@/shared/tray/text";
import {
  FULL_SCREEN,
  FULL_SCREEN_KEYBOARD,
  KEYBOARD,
  KEYBOARD_ON_FOCUS,
  useTrayStepOptions,
} from "@/shared/tray/theme";
import { BackToBoxAction, BoxBody, SizesAction, SizesBody } from "./box-steps";
import {
  type Box,
  BOXES,
  type Destination,
  DESTINATIONS,
  RECIPIENTS,
} from "./choices";
import { DetailsPages, REVIEW_PAGE } from "./details-pages";

const MESSAGE_PAGE = 0;

export const MixedStepsTray = () => {
  const [destination, setDestination] = useState<Destination>("gh");
  const [box, setBox] = useState<Box>(BOXES[0]);
  const [typedName, setTypedName] = useState("");
  const [address, setAddress] = useState("");
  const [message, setMessage] = useState("");
  const [label, setLabel] = useState("");
  const [detailsPage, setDetailsPage] = useState(MESSAGE_PAGE);
  const recipient = RECIPIENTS[destination];
  const { days, price } = countryOf(destination);
  const name = typedName.trim() || recipient.name;
  const typesOnPage = detailsPage === MESSAGE_PAGE;

  return (
    <Tray.Root stepOptions={useTrayStepOptions()}>
      <DemoTrigger />

      <Tray.Step key="destination">
        <StepHeader title="New Parcel" />
        <Tray.Body>
          <Tray.Section>
            <CountryOptions
              codes={DESTINATIONS}
              selected={destination}
              onSelect={setDestination}
            />
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <Action label="Continue" />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step key="box">
        <StepHeader title="Pick a Box" back right={<SizesAction />} />
        <BoxBody destination={destination} box={box} onSelect={setBox} />
        <Tray.Footer>
          <Action label="Continue" />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step
        key="recipient"
        options={{ ...KEYBOARD, keyboardType: "default" }}
      >
        <StepHeader title="Recipient" back />
        <Tray.Body>
          <Tray.Section>
            <Field
              autoCapitalize="words"
              autoFocus
              lead={<Flag code={destination} size={26} />}
              onChangeText={setTypedName}
              placeholder={recipient.name}
              value={typedName}
            />
            <Note>The courier checks it against their ID.</Note>
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <Action label="Continue" />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step
        key="address"
        options={{ ...KEYBOARD, keyboardType: "default" }}
      >
        <StepHeader title="Address" back />
        <Tray.Body>
          <Tray.Section>
            <OnShow run={() => setDetailsPage(MESSAGE_PAGE)} />
            <Field
              autoCapitalize="words"
              autoFocus
              lead={<Flag code={destination} size={26} />}
              multiline
              onChangeText={setAddress}
              placeholder={recipient.address}
              value={address}
            />
            <Note>The courier calls when they reach the gate.</Note>
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <Action label="Continue" />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step
        key="details"
        options={{
          ...(typesOnPage
            ? FULL_SCREEN_KEYBOARD
            : { ...FULL_SCREEN, ...KEYBOARD_ON_FOCUS }),
          keyboardType: "default",
        }}
      >
        <ScreenHeader progress right={<CountryInfo code={destination} />} />
        <DetailsPages
          destination={destination}
          box={box}
          name={name}
          message={message}
          onMessage={setMessage}
          firstPage={detailsPage}
        />
        <Tray.Footer>
          <PagesAction
            labels={["Continue", "Looks Good"]}
            inputPages={[MESSAGE_PAGE]}
            onAdvance={() => setDetailsPage(REVIEW_PAGE)}
          />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step key="label" options={{ ...KEYBOARD, keyboardType: "default" }}>
        <StepHeader title="Name This Parcel" back />
        <Tray.Body>
          <Tray.Section>
            <Field
              autoCapitalize="sentences"
              autoFocus
              lead={<Flag code={destination} size={26} />}
              onChangeText={setLabel}
              placeholder="Birthday box"
              value={label}
            />
            <Note>You see this name in your list of parcels.</Note>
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
            <FlagBadge code={destination} icon="checkmark" />
            <Heading>See you tomorrow</Heading>
            <Copy>
              The courier comes between 9 AM and noon. Have the box taped shut
              by then.
            </Copy>
            <Group>
              <Row label="Parcel" value={label.trim() || "Birthday box"} />
              <Row label="At the door" value={`In ${inDays(days)}`} />
              <Row label="Total" value={`$${price + box.extra}`} strong />
            </Group>
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <FinishAction label="Done" />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step key="sizes">
        <StepHeader title="Box Sizes" back="box" />
        <SizesBody destination={destination} />
        <Tray.Footer>
          <BackToBoxAction />
        </Tray.Footer>
      </Tray.Step>
    </Tray.Root>
  );
};
