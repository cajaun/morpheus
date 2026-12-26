import { useState } from "react";
import { Tray, useTrayNavigation } from "react-native-morpheus";
import { Action } from "@/shared/tray/actions";
import { CodeField } from "@/shared/tray/code-field/code-field";
import { Field } from "@/shared/tray/fields";
import { StepHeader } from "@/shared/tray/step-header";
import { Copy, Heading, Note } from "@/shared/tray/text";
import { Flag, FlagNote } from "@/features/how-it-works/parcel/flag";
import { NotificationCard } from "@/features/how-it-works/parcel/notification-card";
import { KEYBOARD, useTrayStepOptions } from "@/shared/tray/theme";
import { buzzError } from "@/shared/tray/haptics";
import { DemoTrigger } from "@/shared/demo/demo-trigger";

const CODE = "482160";

const ConfirmAction = ({
  code,
  onReject,
}: {
  code: string;
  onReject: () => void;
}) => {
  const { close } = useTrayNavigation();

  return <Action label="Confirm" onPress={code === CODE ? close : onReject} />;
};

export const KeyboardHandoffTray = () => {
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [rejections, setRejections] = useState(0);
  const [rejected, setRejected] = useState(false);

  const reject = () => {
    buzzError();
    setCode("");
    setRejected(true);
    setRejections((count) => count + 1);
  };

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
            <CodeField
              value={code}
              onChange={(next) => {
                setCode(next);
                setRejected(false);
              }}
              onFilled={() => {
                if (code !== CODE) {
                  reject();
                }
              }}
              rejected={rejected}
              rejections={rejections}
            />
            <FlagNote code="jm" tone={rejected ? "error" : "muted"}>
              {rejected
                ? "That's not the one. Try 482 160."
                : `Sent to ${phone.trim() || "your phone"}. It's 482 160.`}
            </FlagNote>
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <ConfirmAction code={code} onReject={reject} />
        </Tray.Footer>
      </Tray.Step>
    </Tray.Root>
  );
};
