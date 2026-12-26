import { useState } from "react";
import type { SFSymbol } from "expo-symbols";
import { Tray } from "react-native-morpheus";
import { Action, FinishAction } from "@/features/how-it-works/kit/actions";
import { PageField } from "@/features/how-it-works/kit/fields";
import { Group, Row } from "@/features/how-it-works/kit/group";
import { Option, Options } from "@/features/how-it-works/kit/option";
import { PagesAction } from "@/features/how-it-works/kit/pages-action";
import { ScreenHeader } from "@/features/how-it-works/kit/screen-header";
import { StepHeader } from "@/features/how-it-works/kit/step-header";
import { Copy, Heading, ScreenTitle } from "@/features/how-it-works/kit/text";
import { CountryInfo } from "@/features/how-it-works/parcel/country-info";
import { FlagBadge } from "@/features/how-it-works/parcel/flag";
import {
  FULL_SCREEN_KEYBOARD,
  useTrayStepOptions,
} from "@/features/how-it-works/theme";
import { ExampleTrigger } from "@/shared/demo/example-trigger";

const CARDS: readonly { title: string; detail: string; icon: SFSymbol }[] = [
  { title: "Plain", detail: "White card, black ink", icon: "rectangle" },
  { title: "Lined", detail: "Reads like a letter", icon: "text.justify" },
  { title: "Photo", detail: "Kingston on the front", icon: "photo" },
];

const LABELS = ["Continue", "Continue", "See the Card"] as const;

// the page between the two has nothing to type in
const INPUT_PAGES = [0, 2];

// the keyboard leaves for the page in the middle, comes back for the last one and goes with it
export const FullScreenEditorTray = () => {
  const [text, setText] = useState("");
  const [card, setCard] = useState(CARDS[0]!);
  const [signature, setSignature] = useState("");

  return (
    <Tray.Root stepOptions={useTrayStepOptions()}>
      <Tray.Trigger haptics="feedback">
        <ExampleTrigger />
      </Tray.Trigger>

      <Tray.Step key="intro">
        <StepHeader title="Gift Card" />
        <Tray.Body>
          <Tray.Section>
            <FlagBadge code="ca" icon="gift.fill" />
            <Heading>A few words for Jordan</Heading>
            <Copy>
              We print them on a card and tuck it in the top of the box, so it's
              the first thing they see.
            </Copy>
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <Action label="Write the Card" />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step
        key="card"
        options={{ ...FULL_SCREEN_KEYBOARD, keyboardType: "default" }}
      >
        <ScreenHeader progress right={<CountryInfo code="ca" />} />
        <Tray.Pages>
          <Tray.Page className="flex-1">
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
          </Tray.Page>
          <Tray.Page className="flex-1">
            <Tray.Body style={{ flex: 1 }}>
              <Tray.Section>
                <ScreenTitle title="Pick a card">
                  All three are the size of a postcard and fit any box.
                </ScreenTitle>
                <Options>
                  {CARDS.map((item) => (
                    <Option
                      key={item.title}
                      {...item}
                      selected={item === card}
                      onPress={() => setCard(item)}
                    />
                  ))}
                </Options>
              </Tray.Section>
            </Tray.Body>
          </Tray.Page>
          <Tray.Page className="flex-1">
            <Tray.Body style={{ flex: 1 }}>
              <Tray.Section>
                <ScreenTitle title="Sign it">
                  This goes at the bottom, in the same ink.
                </ScreenTitle>
                <PageField
                  autoCapitalize="words"
                  autoFocus
                  onChangeText={setSignature}
                  placeholder="Love, Andre"
                  value={signature}
                />
              </Tray.Section>
            </Tray.Body>
          </Tray.Page>
        </Tray.Pages>
        <Tray.Footer>
          <PagesAction labels={LABELS} inputPages={INPUT_PAGES} />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step key="ready">
        <StepHeader title="Your Card" />
        <Tray.Body>
          <Tray.Section>
            <FlagBadge code="ca" icon="envelope.fill" />
            <Heading>On its way to Toronto</Heading>
            <Copy>
              {text.trim() || "Happy birthday! Save this one for Friday."}
            </Copy>
            <Group>
              <Row label="Card" value={card.title} />
              <Row label="Signed" value={signature.trim() || "Love, Andre"} />
            </Group>
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <FinishAction label="Print the Card" />
        </Tray.Footer>
      </Tray.Step>
    </Tray.Root>
  );
};
