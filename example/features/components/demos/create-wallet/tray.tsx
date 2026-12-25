import { Tray } from "react-native-morpheus";
import { OnboardingPageHeader } from "@/features/components/kit/page-header";
import { StepHeader } from "@/features/components/kit/step-header";
import { ExampleTrigger } from "@/shared/demo/example-trigger";
import { FLOW_FOOTER } from "./actions";
import { FULL_SCREEN_KEYBOARD_OPTIONS, STEP_OPTIONS } from "./options";
import { WalletPages } from "./pages";
import { IntroStep, ReadyStep, SecurityStep } from "./steps";

// the tray's footer stays on screen into fullscreen and rises with the keyboard
export const FullScreenKeyboardFooterTray = () => (
  <Tray.Root stepOptions={STEP_OPTIONS} footer={FLOW_FOOTER}>
    <Tray.Trigger haptics="feedback">
      <ExampleTrigger />
    </Tray.Trigger>

    <Tray.Step key="intro">
      <StepHeader title="New Wallet" />
      <IntroStep />
    </Tray.Step>

    <Tray.Step key="security">
      <StepHeader title="Security" back />
      <SecurityStep />
    </Tray.Step>

    <Tray.Step key="create" options={FULL_SCREEN_KEYBOARD_OPTIONS}>
      <OnboardingPageHeader />
      <WalletPages />
    </Tray.Step>

    <Tray.Step key="ready">
      <StepHeader title="Wallet Ready" back />
      <ReadyStep />
    </Tray.Step>
  </Tray.Root>
);
