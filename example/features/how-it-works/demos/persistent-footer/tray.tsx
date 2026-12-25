import { useState } from "react";
import type { SFSymbol } from "expo-symbols";
import {
  Tray,
  useTrayNavigation,
  useTrayNavigationState,
} from "react-native-morpheus";
import { Option, Options } from "@/features/how-it-works/kit/option";
import { Perk } from "@/features/how-it-works/kit/perk";
import { StepHeader } from "@/features/how-it-works/kit/step-header";
import { Copy, Heading } from "@/features/how-it-works/kit/text";
import { FlagStack } from "@/features/how-it-works/parcel/flag";
import {
  useTrayStepOptions,
  useTrayTheme,
} from "@/features/how-it-works/theme";
import { ExampleTrigger } from "@/shared/demo/example-trigger";
import { CleaveButton } from "@/shared/ui/cleave-button/cleave-button";

type Choice = { id: string; title: string; detail: string; icon: SFSymbol };

const SIZES: readonly Choice[] = [
  {
    id: "documents",
    title: "Documents",
    detail: "Letters and papers",
    icon: "doc.text",
  },
  {
    id: "small",
    title: "Small Box",
    detail: "Fits a pair of shoes",
    icon: "shippingbox",
  },
  {
    id: "medium",
    title: "Medium Box",
    detail: "Fits a winter coat",
    icon: "shippingbox.fill",
  },
  {
    id: "tube",
    title: "Long Tube",
    detail: "Posters and prints",
    icon: "scroll",
  },
  {
    id: "suitcase",
    title: "Suitcase",
    detail: "Up to 23 kg",
    icon: "suitcase",
  },
];

// one footer on the root, it never leaves and its button splits in the middle step
const ParcelFooter = () => {
  const theme = useTrayTheme();
  const { next, back, close } = useTrayNavigation();
  const { index, total } = useTrayNavigationState();

  return (
    <Tray.Footer>
      <CleaveButton
        step={index}
        totalSteps={total}
        onFinish={close}
        primaryAction={{
          backgroundColor: theme.action,
          label: index >= total - 1 ? "Book Collection" : "Continue",
          onPress: next,
          textColor: theme.onAction,
        }}
        secondaryAction={{
          backgroundColor: theme.surface,
          label: "Back",
          onPress: back,
          textColor: theme.text,
        }}
      />
    </Tray.Footer>
  );
};

// a stable element so the footer keeps its identity across renders
const FOOTER = <ParcelFooter />;

// a short step, a tall one and one in between, the footer holds still through all of it
export const PersistentFooterTray = () => {
  const [size, setSize] = useState(SIZES[1]!);

  return (
    <Tray.Root stepOptions={useTrayStepOptions()} footer={FOOTER}>
      <Tray.Trigger haptics="feedback">
        <ExampleTrigger />
      </Tray.Trigger>

      <Tray.Step key="send">
        <StepHeader title="Send a Parcel" />
        <Tray.Body>
          <Tray.Section>
            <FlagStack codes={["jm", "ca", "gb", "jp", "br"]} />
            <Heading>From your door to theirs</Heading>
            <Copy>
              Tell us what you're sending and we'll collect it, take it through
              customs and bring it to their door.
            </Copy>
          </Tray.Section>
        </Tray.Body>
      </Tray.Step>

      <Tray.Step key="size">
        <StepHeader title="Your Parcel" back />
        <Tray.Body>
          <Tray.Section>
            <Options>
              {SIZES.map((item) => (
                <Option
                  key={item.id}
                  icon={item.icon}
                  title={item.title}
                  detail={item.detail}
                  selected={item.id === size.id}
                  onPress={() => setSize(item)}
                />
              ))}
            </Options>
          </Tray.Section>
        </Tray.Body>
      </Tray.Step>

      <Tray.Step key="ready">
        <StepHeader title="Collection" back />
        <Tray.Body>
          <Tray.Section>
            <Heading>We'll come to you</Heading>
            <Copy>
              The courier brings your label, so there's nothing to print.
            </Copy>
            <Perk icon={size.icon} title={size.title} />
            <Perk icon="clock" title="Tomorrow, 9 AM to 12 PM" />
            <Perk icon="house" title="Someone needs to be home" />
          </Tray.Section>
        </Tray.Body>
      </Tray.Step>
    </Tray.Root>
  );
};
