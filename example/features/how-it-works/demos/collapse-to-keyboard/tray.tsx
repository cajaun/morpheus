import { useState } from "react";
import { Tray } from "react-native-morpheus";
import { Action, FinishAction } from "@/shared/tray/actions";
import { Field } from "@/shared/tray/fields";
import { Group, Row } from "@/shared/tray/group";
import { ScreenHeader } from "@/shared/tray/screen-header";
import { StepHeader } from "@/shared/tray/step-header";
import { Copy, Heading, ScreenTitle } from "@/shared/tray/text";
import { Flag } from "@/features/how-it-works/parcel/flag";
import { KINGSTON, TORONTO } from "@/features/how-it-works/parcel/places";
import { Route } from "@/features/how-it-works/parcel/route";
import { FULL_SCREEN, KEYBOARD, useTrayStepOptions } from "@/shared/tray/theme";
import { DemoTrigger } from "@/shared/demo/demo-trigger";
import { LabelCard, PLACES } from "./label-card";

export const CollapseToKeyboardTray = () => {
  const [place, setPlace] = useState<string>(PLACES[0]);
  const [note, setNote] = useState("");

  return (
    <Tray.Root stepOptions={useTrayStepOptions()}>
      <DemoTrigger />

      <Tray.Step key="intro">
        <StepHeader title="Delivery" />
        <Tray.Body>
          <Tray.Section>
            <Route from={KINGSTON} to={TORONTO} />
            <Heading>Help the courier find Justin</Heading>
            <Copy>
              Choose where to leave the parcel, then add anything that helps at
              the door.
            </Copy>
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <Action label="Choose a Place" />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step key="place" options={FULL_SCREEN}>
        <ScreenHeader />
        <Tray.Body style={{ flex: 1 }}>
          <Tray.Section>
            <ScreenTitle title="Pick a safe place">
              We print it on the label, so the courier sees it at the door.
            </ScreenTitle>
            <LabelCard place={place} onSelect={setPlace} />
            <Group>
              <Row label="Parcel" value="Medium box" />
              <Row label="Arrives" value="In 4 days, by 4 PM" />
            </Group>
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <Action label="Continue" />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step key="note" options={KEYBOARD}>
        <StepHeader title="Courier Note" back />
        <Tray.Body>
          <Tray.Section>
            <Field
              autoCapitalize="sentences"
              autoFocus
              lead={<Flag code="ca" size={26} />}
              multiline
              onChangeText={setNote}
              placeholder="The bell is broken, please knock"
              value={note}
            />
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <FinishAction label={note.trim() ? "Add Note" : "Skip"} />
        </Tray.Footer>
      </Tray.Step>
    </Tray.Root>
  );
};
