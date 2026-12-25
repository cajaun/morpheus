import { useState } from "react";
import { Tray } from "react-native-morpheus";
import { Action, FinishAction } from "@/features/how-it-works/kit/actions";
import { Field, PageField } from "@/features/how-it-works/kit/fields";
import { ScreenHeader } from "@/features/how-it-works/kit/screen-header";
import { StepHeader } from "@/features/how-it-works/kit/step-header";
import {
  Copy,
  Heading,
  Note,
  ScreenTitle,
} from "@/features/how-it-works/kit/text";
import { KINGSTON, LISBON } from "@/features/how-it-works/parcel/places";
import { Route } from "@/features/how-it-works/parcel/route";
import {
  FULL_SCREEN_KEYBOARD,
  KEYBOARD,
  useTrayStepOptions,
} from "@/features/how-it-works/theme";
import { ExampleTrigger } from "@/shared/demo/example-trigger";

// both typing steps ask for the same keyboard, so it never moves between them
export const FullScreenKeyboardToStepTray = () => {
  const [contents, setContents] = useState("");
  const [name, setName] = useState("");

  return (
    <Tray.Root stepOptions={useTrayStepOptions()}>
      <Tray.Trigger haptics="feedback">
        <ExampleTrigger />
      </Tray.Trigger>

      <Tray.Step key="intro">
        <StepHeader title="Customs Form" />
        <Tray.Body>
          <Tray.Section>
            <Route from={KINGSTON} to={LISBON} />
            <Heading>Two things before it flies</Heading>
            <Copy>
              Customs wants to know what's in the box and who will answer if
              they call.
            </Copy>
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <Action label="Fill It In" />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step
        key="contents"
        options={{ ...FULL_SCREEN_KEYBOARD, keyboardType: "default" }}
      >
        <ScreenHeader />
        <Tray.Body style={{ flex: 1 }}>
          <Tray.Section>
            <ScreenTitle title="What's inside?">
              A few words are enough. They go on the outside of the box.
            </ScreenTitle>
            <PageField
              autoCapitalize="words"
              autoFocus
              onChangeText={setContents}
              placeholder="A wool sweater and two books"
              value={contents}
            />
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <Action label="Continue" />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step key="name" options={{ ...KEYBOARD, keyboardType: "default" }}>
        <StepHeader title="Contact Name" back />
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
              Only if something needs explaining. Most parcels go straight
              through.
            </Note>
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <FinishAction label="Finish the Form" />
        </Tray.Footer>
      </Tray.Step>
    </Tray.Root>
  );
};
