import { useState } from "react";
import { Tray, useTrayNavigation } from "react-native-morpheus";
import { Action, FinishAction } from "@/features/how-it-works/kit/actions";
import { PageField } from "@/features/how-it-works/kit/fields";
import { Option } from "@/features/how-it-works/kit/option";
import { ScreenHeader } from "@/features/how-it-works/kit/screen-header";
import { StepHeader } from "@/features/how-it-works/kit/step-header";
import { Copy, Heading, ScreenTitle } from "@/features/how-it-works/kit/text";
import {
  FULL_SCREEN_KEYBOARD,
  useTrayStepOptions,
} from "@/features/how-it-works/theme";
import { ExampleTrigger } from "@/shared/demo/example-trigger";

const CardStep = ({ message }: { message: string }) => {
  const { next } = useTrayNavigation();

  return (
    <Tray.Body>
      <Tray.Section>
        <Heading>A few words for Jordan</Heading>
        <Copy>
          We print them on a card and tuck it in the top of the box, so it's the
          first thing they see.
        </Copy>
        <Option
          icon="square.and.pencil"
          title="Your Message"
          detail={message || "Nothing on it yet"}
          onPress={next}
        />
      </Tray.Section>
    </Tray.Body>
  );
};

// takes the page back to the tray it opened from
const KeepAction = () => {
  const { requestClose } = useTrayNavigation();

  return <Action label="Done" onPress={requestClose} />;
};

export const StepToFullScreenKeyboardTray = () => {
  const [text, setText] = useState("");
  const message = text.trim();

  return (
    <Tray.Root stepOptions={useTrayStepOptions()}>
      <Tray.Trigger haptics="feedback">
        <ExampleTrigger />
      </Tray.Trigger>

      <Tray.Step key="card">
        <StepHeader title="Gift Card" />
        <CardStep message={message} />
        <Tray.Footer>
          {message ? (
            <FinishAction label="Print the Card" />
          ) : (
            <Action label="Write a Message" />
          )}
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step
        key="message"
        options={{ ...FULL_SCREEN_KEYBOARD, keyboardType: "default" }}
      >
        <ScreenHeader />
        <Tray.Body style={{ flex: 1 }}>
          <Tray.Section>
            <ScreenTitle title="Write to Jordan">
              The card holds about three lines, so keep it short.
            </ScreenTitle>
            <PageField
              autoCapitalize="sentences"
              autoFocus
              multiline
              maxLength={120}
              onChangeText={setText}
              placeholder="Happy birthday! Save this one for Friday."
              value={text}
            />
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <KeepAction />
        </Tray.Footer>
      </Tray.Step>
    </Tray.Root>
  );
};
