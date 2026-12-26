import { useState } from "react";
import type { SFSymbol } from "expo-symbols";
import { Tray } from "react-native-morpheus";
import { Action, FinishAction } from "@/shared/tray/actions";
import { Field, PageField } from "@/shared/tray/fields";
import { Option, Options } from "@/shared/tray/option";
import { OnShow } from "@/shared/tray/on-show";
import { PagesAction } from "@/shared/tray/pages-action";
import { ScreenHeader } from "@/shared/tray/screen-header";
import { StepHeader } from "@/shared/tray/step-header";
import { Copy, Heading, Note, ScreenTitle } from "@/shared/tray/text";
import { CountryInfo } from "@/features/how-it-works/parcel/country-info";
import { Flag } from "@/features/how-it-works/parcel/flag";
import { KINGSTON, LISBON } from "@/features/how-it-works/parcel/places";
import { Route } from "@/features/how-it-works/parcel/route";
import {
  FULL_SCREEN_KEYBOARD,
  KEYBOARD,
  useTrayStepOptions,
} from "@/shared/tray/theme";
import { DemoTrigger } from "@/shared/demo/demo-trigger";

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

const INPUT_PAGES = [0, 2];
const LAST_PAGE = LABELS.length - 1;

export const CollapseWhileTypingTray = () => {
  const [contents, setContents] = useState("");
  const [material, setMaterial] = useState("");
  const [reason, setReason] = useState(REASONS[0]!);
  const [name, setName] = useState("");
  const [firstPage, setFirstPage] = useState(0);

  return (
    <Tray.Root stepOptions={useTrayStepOptions()}>
      <DemoTrigger />

      <Tray.Step key="intro">
        <StepHeader title="Customs Form" />
        <Tray.Body>
          <Tray.Section>
            <OnShow run={() => setFirstPage(0)} />
            <Route from={KINGSTON} to={LISBON} />
            <Heading>Four things before it flies</Heading>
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
        key="form"
        options={{ ...FULL_SCREEN_KEYBOARD, keyboardType: "default" }}
      >
        <ScreenHeader progress right={<CountryInfo code="pt" />} />
        <Tray.Pages initialPage={firstPage}>
          <Tray.Page className="flex-1">
            <Tray.Body style={{ flex: 1 }}>
              <Tray.Section>
                <ScreenTitle title="List the contents">
                  A few words will do. We print them on the outside of the box.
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
                <ScreenTitle title="Give a reason">
                  Customs uses it to decide if Ana has to pay.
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
                <ScreenTitle title="Name the materials">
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
            <Note>Customs calls them with any question about the box.</Note>
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <FinishAction label="Finish the Form" />
        </Tray.Footer>
      </Tray.Step>
    </Tray.Root>
  );
};
