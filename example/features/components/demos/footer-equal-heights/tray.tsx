import { Tray, useTrayNavigation } from "react-native-morpheus";
import { DemoCard, DemoCopy } from "@/features/components/kit/demo-card";
import { PrimaryButton } from "@/features/components/kit/primary-button";
import { StepHeader } from "@/features/components/kit/step-header";
import { ExampleTrigger } from "@/shared/demo/example-trigger";

const CARD_HEIGHT = 180;

const Body = ({
  color,
  tint,
  icon,
  copy,
}: {
  color: string;
  tint: string;
  icon: "1.circle.fill" | "2.circle.fill" | "3.circle.fill";
  copy: string;
}) => (
  <Tray.Body>
    <Tray.Section style={{ gap: 16 }}>
      <DemoCard height={CARD_HEIGHT} color={color} tint={tint} icon={icon} />
      <DemoCopy>{copy}</DemoCopy>
    </Tray.Section>
  </Tray.Body>
);

const NextButton = ({ label }: { label: string }) => {
  const { next } = useTrayNavigation();

  return <PrimaryButton label={label} onPress={next} />;
};

export const FooterEqualHeightsTray = () => (
  <Tray.Root stepOptions={{ className: "bg-white" }}>
    <Tray.Trigger haptics="feedback">
      <ExampleTrigger />
    </Tray.Trigger>

    <Tray.Step key="footer-equal-one">
      <StepHeader title="A title" />
      <Body
        color="#DDF5FF"
        tint="#09B6F4"
        icon="1.circle.fill"
        copy="Same height as step two, footer included."
      />
      <Tray.Footer>
        <NextButton label="Continue" />
      </Tray.Footer>
    </Tray.Step>

    <Tray.Step key="footer-equal-two">
      <StepHeader title="A much longer title" back />
      <Body
        color="#FFE9DD"
        tint="#FF7A2F"
        icon="2.circle.fill"
        copy="A different footer of the same height."
      />
      <Tray.Footer exit="withContent">
        <NextButton label="Continue" />
      </Tray.Footer>
    </Tray.Step>

    <Tray.Step key="footer-equal-three">
      <StepHeader title="A not so long title" back />
      <Body
        color="#E4F8E9"
        tint="#22C766"
        icon="3.circle.fill"
        copy="Same body, no footer. Go back to bring it in."
      />
    </Tray.Step>
  </Tray.Root>
);
