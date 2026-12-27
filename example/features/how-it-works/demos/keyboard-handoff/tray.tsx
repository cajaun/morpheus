import { type RefObject, useRef, useState } from "react";
import { Tray, useTrayNavigation } from "react-native-morpheus";
import { Action } from "@/shared/tray/actions";
import { Field } from "@/shared/tray/fields";
import { StepHeader } from "@/shared/tray/step-header";
import { Copy, Heading, Note } from "@/shared/tray/text";
import { Flag } from "@/features/how-it-works/parcel/flag";
import { NotificationCard } from "@/features/how-it-works/parcel/notification-card";
import { KEYBOARD, useTrayStepOptions } from "@/shared/tray/theme";
import { DemoTrigger } from "@/shared/demo/demo-trigger";
import { CodeEntry, type CodeEntryRef } from "./code-entry";

const ConfirmAction = ({
  entry,
}: {
  entry: RefObject<CodeEntryRef | null>;
}) => {
  const { close } = useTrayNavigation();

  return (
    <Action
      label="Confirm"
      onPress={() => {
        if (entry.current?.confirm()) {
          close();
        }
      }}
    />
  );
};

export const KeyboardHandoffTray = () => {
  const [phone, setPhone] = useState("");
  const entry = useRef<CodeEntryRef>(null);

  return (
    <Tray.Root stepOptions={useTrayStepOptions()}>
      <DemoTrigger />

      <Tray.Step key="intro">
        <StepHeader title="Delivery Code" />
        <Tray.Body>
          <Tray.Section>
            <NotificationCard
              icon="message.fill"
              country="jm"
              title="Your parcel is outside"
              body="Give the courier 482 160"
              time="now"
            />
            <Heading>The courier knows it's you</Heading>
            <Copy>
              We text you a code when the courier arrives. They ask for it
              before they hand anything over.
            </Copy>
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <Action label="Set It Up" />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step
        key="phone"
        options={{ ...KEYBOARD, keyboardType: "phone-pad" }}
      >
        <StepHeader title="Phone Number" back />
        <Tray.Body>
          <Tray.Section>
            <Field
              autoFocus
              lead={<Flag code="jm" size={26} />}
              onChangeText={setPhone}
              placeholder="(876) 555-0142"
              value={phone}
            />
            <Note>We hide it when the courier calls you.</Note>
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <Action label="Text Me a Code" />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step
        key="code"
        options={{ ...KEYBOARD, keyboardType: "number-pad" }}
      >
        <StepHeader title="Enter Code" back />
        <Tray.Body>
          <Tray.Section>
            <CodeEntry ref={entry} phone={phone} />
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <ConfirmAction entry={entry} />
        </Tray.Footer>
      </Tray.Step>
    </Tray.Root>
  );
};
