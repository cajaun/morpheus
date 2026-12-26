import { useState } from "react";
import type { SFSymbol } from "expo-symbols";
import { Tray, useTrayNavigation } from "react-native-morpheus";
import { Action, FinishAction } from "@/features/how-it-works/kit/actions";
import { Field, PageField } from "@/features/how-it-works/kit/fields";
import { Option, Options } from "@/features/how-it-works/kit/option";
import { PagesAction } from "@/features/how-it-works/kit/pages-action";
import { ScreenHeader } from "@/features/how-it-works/kit/screen-header";
import { StepHeader } from "@/features/how-it-works/kit/step-header";
import {
  Copy,
  Heading,
  Note,
  ScreenTitle,
} from "@/features/how-it-works/kit/text";
import { CountryInfo } from "@/features/how-it-works/parcel/country-info";
import { Flag } from "@/features/how-it-works/parcel/flag";
import { KINGSTON, LISBON } from "@/features/how-it-works/parcel/places";
import { Route } from "@/features/how-it-works/parcel/route";
import {
  FULL_SCREEN_KEYBOARD,
  KEYBOARD,
  useTrayStepOptions,
} from "@/features/how-it-works/theme";
import { ExampleTrigger } from "@/shared/demo/example-trigger";

const REASONS: readonly { title: string; detail: string; icon: SFSymbol }[] = [
  { title: "A Gift", detail: "Nothing to pay under €45", icon: "gift" },
  {
    title: "My Own Things",
    detail: "Used, and coming with me",
    icon: "tshirt",
  },
  { title: "Something Sold", detail: "They'll ask for a receipt", icon: "tag" },
];

const LABELS = ["Continue", "Continue", "One More Thing"] as const;

// the page between the two has nothing to type in
const INPUT_PAGES = [0, 2];
const LAST_PAGE = LABELS.length - 1;

const StartAction = ({ onStart }: { onStart: () => void }) => {
  const { next } = useTrayNavigation();

  return (
    <Action
      label="Fill It In"
      onPress={() => {
        onStart();
        next();
      }}
    />
  );
};

// the last page and the step after it ask for the same keyboard, so it stays up while the page shrinks around it
export const CollapseWhileTypingTray = () => {
  const [contents, setContents] = useState("");
  const [material, setMaterial] = useState("");
  const [reason, setReason] = useState(REASONS[0]!);
  const [name, setName] = useState("");
  // going back from the tray opens the pages where it left them
  const [firstPage, setFirstPage] = useState(0);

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
            <Heading>Four things before it flies</Heading>
            <Copy>
              Customs wants to know what's in the box and who will answer if
              they call.
            </Copy>
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <StartAction onStart={() => setFirstPage(0)} />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step
        key="form"
        options={{ ...FULL_SCREEN_KEYBOARD, keyboardType: "default" }}
      >
        <ScreenHeader progress right={<CountryInfo code="pt" />} />
        <Tray.Pages initialPage={firstPage}>
          <Tray.Page className="flex-1">
            <Tray.Body style={{ flex: 1 }}>
              <Tray.Section>
                <ScreenTitle title="What's inside?">
                  A few words are enough. They go on the outside of the box.
                </ScreenTitle>
                <PageField
                  autoCapitalize="sentences"
                  autoFocus
                  onChangeText={setContents}
                  placeholder="A sweater and two books"
                  value={contents}
                />
              </Tray.Section>
            </Tray.Body>
          </Tray.Page>
          <Tray.Page className="flex-1">
            <Tray.Body style={{ flex: 1 }}>
              <Tray.Section>
                <ScreenTitle title="Why are you sending it?">
                  It decides whether anyone has to pay on the other side.
                </ScreenTitle>
                <Options>
                  {REASONS.map((item) => (
                    <Option
                      key={item.title}
                      {...item}
                      selected={item === reason}
                      onPress={() => setReason(item)}
                    />
                  ))}
                </Options>
              </Tray.Section>
            </Tray.Body>
          </Tray.Page>
          <Tray.Page className="flex-1">
            <Tray.Body style={{ flex: 1 }}>
              <Tray.Section>
                <ScreenTitle title="What's it made of?">
                  They ask for clothes, toys and anything with a battery.
                </ScreenTitle>
                <PageField
                  autoCapitalize="sentences"
                  autoFocus
                  onChangeText={setMaterial}
                  placeholder="Wool and paper"
                  value={material}
                />
              </Tray.Section>
            </Tray.Body>
          </Tray.Page>
        </Tray.Pages>
        <Tray.Footer>
          <PagesAction
            labels={LABELS}
            inputPages={INPUT_PAGES}
            onLeave={() => setFirstPage(LAST_PAGE)}
          />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step key="name" options={{ ...KEYBOARD, keyboardType: "default" }}>
        <StepHeader title="Contact Name" back />
        <Tray.Body>
          <Tray.Section>
            <Field
              autoCapitalize="words"
              autoFocus
              lead={<Flag code="pt" size={26} />}
              onChangeText={setName}
              placeholder="Ana Costa"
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
