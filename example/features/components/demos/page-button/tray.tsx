import { Tray } from "react-native-morpheus";
import { StepButton } from "@/features/components/demos/create-wallet/actions";
import {
  FULL_SCREEN_KEYBOARD_OPTIONS,
  STEP_OPTIONS,
} from "@/features/components/demos/create-wallet/options";
import { WalletPages } from "@/features/components/demos/create-wallet/pages";
import {
  IntroStep,
  ReadyStep,
  SecurityStep,
} from "@/features/components/demos/create-wallet/steps";
import { OnboardingPageHeader } from "@/features/components/kit/page-header";
import { StepHeader } from "@/features/components/kit/step-header";
import { ExampleTrigger } from "@/shared/demo/example-trigger";

// the same flow without a tray footer, each step and the pages bring their own button
export const FullScreenKeyboardPageButtonTray = () => (
  <Tray.Root stepOptions={STEP_OPTIONS}>
    <Tray.Trigger haptics="feedback">
      <ExampleTrigger />
    </Tray.Trigger>

    <Tray.Step key="intro">
      <StepHeader title="New Wallet" />
      <IntroStep action={<StepButton />} />
    </Tray.Step>

    <Tray.Step key="security">
      <StepHeader title="Security" back />
      <SecurityStep action={<StepButton />} />
    </Tray.Step>

    <Tray.Step key="create" options={FULL_SCREEN_KEYBOARD_OPTIONS}>
      <OnboardingPageHeader />
      <WalletPages ownsButton />
    </Tray.Step>

    <Tray.Step key="ready">
      <StepHeader title="Wallet Ready" back />
      <ReadyStep action={<StepButton last />} />
    </Tray.Step>
  </Tray.Root>
);
