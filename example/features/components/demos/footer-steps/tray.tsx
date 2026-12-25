import type { SFSymbol } from "expo-symbols";
import { Tray, useTrayNavigation } from "react-native-morpheus";
import { DemoCard } from "@/features/components/kit/demo-card";
import { PrimaryButton } from "@/features/components/kit/primary-button";
import { StepHeader } from "@/features/components/kit/step-header";
import { ExampleTrigger } from "@/shared/demo/example-trigger";

const Step = ({
  height,
  color,
  tint,
  icon,
  copy,
}: {
  height: number;
  color: string;
  tint: string;
  icon: SFSymbol;
  copy?: string;
}) => (
  <Tray.Body>
    <Tray.Section>
      <DemoCard height={height} color={color} tint={tint} icon={icon} />
    </Tray.Section>
  </Tray.Body>
);

const LastStep = () => {
  const { close } = useTrayNavigation();

  return (
    <Tray.Body>
      <Tray.Section>
        <DemoCard
          height={340}
          color="#F1E8FF"
          tint="#8B5CF6"
          icon="4.circle.fill"
        />
      </Tray.Section>
    </Tray.Body>
  );
};

export const FooterStepsTray = () => (
  <Tray.Root
    stepOptions={{
      className: "bg-white",
      footerStyle: { backgroundColor: "#FFFFFF" },
    }}
  >
    <Tray.Trigger haptics="feedback">
      <ExampleTrigger />
    </Tray.Trigger>

    <Tray.Step key="footer-one">
      <StepHeader title="Step one" />
      <Step height={150} color="#DDF5FF" tint="#09B6F4" icon="1.circle.fill" />
      <Tray.Footer>
        <ContinueButton label="Continue" />
      </Tray.Footer>
    </Tray.Step>

    <Tray.Step key="footer-two">
      <StepHeader title="Step two" back />
      <Step height={300} color="#FFE9DD" tint="#FF7A2F" icon="2.circle.fill" />
      <Tray.Footer>
        <ContinueButton label="Continue" />
      </Tray.Footer>
    </Tray.Step>

    <Tray.Step key="footer-three">
      <StepHeader title="Step three" back />
      <Step height={500} color="#E4F8E9" tint="#22C766" icon="3.circle.fill" />
      <Tray.Footer exit="withContent">
        <ContinueButton label="Continue" />
      </Tray.Footer>
    </Tray.Step>

    <Tray.Step key="footer-four">
      <StepHeader title="Step four" back />
      <LastStep />
    </Tray.Step>
  </Tray.Root>
);

const ContinueButton = ({ label }: { label: string }) => {
  const { next } = useTrayNavigation();

  return <PrimaryButton label={label} onPress={next} />;
};
