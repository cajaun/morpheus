import { useState } from "react";
import { Tray } from "react-native-morpheus";
import { Action, FinishAction } from "@/features/how-it-works/kit/actions";
import { Field } from "@/features/how-it-works/kit/fields";
import { Group, Row } from "@/features/how-it-works/kit/group";
import { StepHeader } from "@/features/how-it-works/kit/step-header";
import { Copy, Heading, Note } from "@/features/how-it-works/kit/text";
import { Flag } from "@/features/how-it-works/parcel/flag";
import { PlaceLine } from "@/features/how-it-works/parcel/place-line";
import { KINGSTON, NEW_YORK } from "@/features/how-it-works/parcel/places";
import { Route } from "@/features/how-it-works/parcel/route";
import { KEYBOARD, useTrayStepOptions } from "@/features/how-it-works/theme";
import { ExampleTrigger } from "@/shared/demo/example-trigger";

// each typing step asks for another keyboard, the first one is taller by its row of suggestions
export const ChangingKeyboardsTray = () => {
  const [note, setNote] = useState("");
  const [code, setCode] = useState("");
  const [email, setEmail] = useState("");

  return (
    <Tray.Root stepOptions={useTrayStepOptions()}>
      <Tray.Trigger haptics="feedback">
        <ExampleTrigger />
      </Tray.Trigger>

      <Tray.Step key="intro">
        <StepHeader title="At the Door" />
        <Tray.Body>
          <Tray.Section>
            <Route from={KINGSTON} to={NEW_YORK} />
            <Heading>Help the courier get in</Heading>
            <Copy>
              Three short questions. Only the courier on the day sees the
              answers.
            </Copy>
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <Action label="Continue" />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step key="note" options={{ ...KEYBOARD, keyboardType: "default" }}>
        <StepHeader title="Directions" back />
        <Tray.Body>
          <Tray.Section>
            <Field
              autoCapitalize="sentences"
              autoCorrect
              autoFocus
              lead={<Flag code="us" size={26} />}
              multiline
              onChangeText={setNote}
              placeholder="Second door on the left, past the bakery"
              spellCheck
              value={note}
            />
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <Action label={note.trim() ? "Continue" : "Skip"} />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step
        key="code"
        options={{ ...KEYBOARD, keyboardType: "number-pad" }}
      >
        <StepHeader title="Gate Code" back />
        <Tray.Body>
          <Tray.Section>
            <Field
              autoFocus
              lead={<Flag code="us" size={26} />}
              onChangeText={setCode}
              placeholder="4821"
              value={code}
            />
            <Note>We delete it once your parcel is delivered.</Note>
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <Action label={code ? "Continue" : "There's No Gate"} />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step
        key="email"
        options={{ ...KEYBOARD, keyboardType: "email-address" }}
      >
        <StepHeader title="Photo of the Door" back />
        <Tray.Body>
          <Tray.Section>
            <Field
              autoCapitalize="none"
              autoFocus
              lead={<Flag code="us" size={26} />}
              onChangeText={setEmail}
              placeholder="tom@example.com"
              value={email}
            />
            <Note>
              The courier takes a photo when it's delivered. Tell us who gets
              it.
            </Note>
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <Action label={email.trim() ? "Continue" : "Skip"} />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step key="ready">
        <StepHeader title="All Set" back />
        <Tray.Body>
          <Tray.Section>
            <PlaceLine
              code="us"
              title="Tom Ellis"
              detail="New York, United States"
            />
            <Group>
              <Row label="Directions" value={note.trim() ? "Added" : "None"} />
              <Row label="Gate code" value={code || "None"} />
              <Row label="Photo to" value={email.trim() || "Nobody"} />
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
