import { Tray } from "react-native-morpheus";
import { StepHeader } from "@/features/components/kit/step-header";
import { ExampleTrigger } from "@/shared/demo/example-trigger";
import { ONBOARDING_ROOT_FOOTER } from "./footer";
import { sharedStepOptions } from "./options";
import { OnboardingPageHeader } from "./page-header";
import { ThirdStep } from "./pages-step";
import { FirstStep, FourthStep, SecondStep } from "./steps";

export const OnboardingExample = () => {
  return (
    <Tray.Root stepOptions={sharedStepOptions} footer={ONBOARDING_ROOT_FOOTER}>
      <Tray.Trigger haptics="feedback">
        <ExampleTrigger />
      </Tray.Trigger>

      <Tray.Step>
        <StepHeader title="Content One" />
        <FirstStep />
      </Tray.Step>

      <Tray.Step>
        <StepHeader title="Content Two" back />
        <SecondStep />
      </Tray.Step>

      <Tray.Step
        options={{
          fullScreen: true,
          shouldScaleBackground: true,
          fullScreenSafeAreaTop: true,
          fullScreenDraggable: false,
          fullScreenCloseBehavior: "returnToShell",
        }}
      >
        <OnboardingPageHeader />
        <ThirdStep />
      </Tray.Step>

      <Tray.Step>
        <StepHeader title="Content Four" back />
        <FourthStep />
      </Tray.Step>
    </Tray.Root>
  );
};
