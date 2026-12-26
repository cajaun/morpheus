import { useState } from "react";
import type { SFSymbol } from "expo-symbols";
import { Tray } from "react-native-morpheus";
import { Action, FinishAction } from "@/features/how-it-works/kit/actions";
import { Group, Row } from "@/features/how-it-works/kit/group";
import { Option } from "@/features/how-it-works/kit/option";
import { ScreenHeader } from "@/features/how-it-works/kit/screen-header";
import { ScreenList } from "@/features/how-it-works/kit/screen-list";
import { StepHeader } from "@/features/how-it-works/kit/step-header";
import { Copy, Heading } from "@/features/how-it-works/kit/text";
import { FlagBadge } from "@/features/how-it-works/parcel/flag";
import { FULL_SCREEN, useTrayStepOptions } from "@/features/how-it-works/theme";
import { ExampleTrigger } from "@/shared/demo/example-trigger";

const CONTENTS: readonly { name: string; icon: SFSymbol }[] = [
  { name: "Clothes", icon: "tshirt" },
  { name: "Shoes", icon: "shoe" },
  { name: "Books", icon: "book" },
  { name: "Toys", icon: "teddybear" },
  { name: "Gifts", icon: "gift" },
  { name: "Electronics", icon: "laptopcomputer" },
  { name: "Headphones", icon: "headphones" },
  { name: "Kitchen Things", icon: "fork.knife" },
  { name: "Tools", icon: "hammer" },
  { name: "Art Supplies", icon: "paintbrush" },
  { name: "Instruments", icon: "guitars" },
  { name: "Sports Gear", icon: "basketball" },
  { name: "Glasses", icon: "eyeglasses" },
  { name: "Papers", icon: "doc.text" },
];

export const FullScreenFooterTray = () => {
  const [contents, setContents] = useState<string[]>(["Clothes"]);

  const toggle = (item: string) =>
    setContents((current) =>
      current.includes(item)
        ? current.filter((name) => name !== item)
        : [...current, item],
    );

  return (
    <Tray.Root stepOptions={useTrayStepOptions()}>
      <Tray.Trigger haptics="feedback">
        <ExampleTrigger />
      </Tray.Trigger>

      <Tray.Step key="intro">
        <StepHeader title="Customs" />
        <Tray.Body>
          <Tray.Section>
            <FlagBadge code="ca" icon="doc.text.fill" />
            <Heading>Tell them what's inside</Heading>
            <Copy>
              Anything that crosses a border needs a short list. We'll fill in
              the form for you, so there's no paperwork.
            </Copy>
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <Action label="Make the List" />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step key="contents" options={FULL_SCREEN}>
        <ScreenHeader />
        <ScreenList
          title="What's in the box?"
          detail="Pick everything that fits. You can change it until we collect it."
          gap={4}
          hasFooter
        >
          {CONTENTS.map(({ name, icon }) => (
            <Option
              key={name}
              icon={icon}
              title={name}
              selected={contents.includes(name)}
              onPress={() => toggle(name)}
            />
          ))}
        </ScreenList>
        <Tray.Footer>
          <Action
            label={
              contents.length === 0
                ? "I'll Do It Later"
                : `Continue With ${contents.length}`
            }
          />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step key="form">
        <StepHeader title="Customs Form" back />
        <Tray.Body>
          <Tray.Section>
            <FlagBadge code="ca" icon="checkmark" />
            <Heading>
              {contents.length === 0
                ? "Add it any time"
                : "That's the paperwork"}
            </Heading>
            <Copy>
              We print the form and stick it to the box when we collect it.
            </Copy>
            <Group>
              <Row label="Going to" value="Toronto, Canada" />
              <Row
                label="Inside"
                value={
                  contents.length === 0
                    ? "Not filled in"
                    : contents.length === 1
                      ? contents[0]!
                      : `${contents.length} things`
                }
              />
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
