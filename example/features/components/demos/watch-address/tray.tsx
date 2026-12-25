import { useState } from "react";
import { Tray } from "react-native-morpheus";
import { OnboardingPageHeader } from "@/features/components/kit/page-header";
import { StepHeader } from "@/features/components/kit/step-header";
import { ExampleTrigger } from "@/shared/demo/example-trigger";
import { WatchAddressInputStep } from "./address-step";
import { WatchAddressChooserStep } from "./chooser-step";
import { CreateNewWalletStep } from "./create-step";
import { AddExistingWalletStep } from "./existing-step";
import type { WalletAction } from "./types";

const FULL_SCREEN_STEP_OPTIONS = {
  fullScreen: true,
  shouldScaleBackground: true,
  fullScreenSafeAreaTop: true,
  fullScreenDraggable: false,
  fullScreenCloseBehavior: "returnToShell",
} as const;

const STEP_OPTIONS = {
  create: { ...FULL_SCREEN_STEP_OPTIONS, keyboardAware: true },
  existing: FULL_SCREEN_STEP_OPTIONS,
  watch: { keyboardAware: true },
} as const;

const NextStep = ({ action }: { action: WalletAction }) => {
  switch (action) {
    case "create":
      return <CreateNewWalletStep />;
    case "existing":
      return <AddExistingWalletStep />;
    case "watch":
      return <WatchAddressInputStep />;
  }
};

const NextStepHeader = ({ action }: { action: WalletAction }) => {
  switch (action) {
    case "create":
      return <OnboardingPageHeader />;
    case "existing":
      return <OnboardingPageHeader showProgress={false} />;
    case "watch":
      return <StepHeader title="Watch Address" weight="font-medium" back />;
  }
};

export const WatchAddressTray = () => {
  const [selectedAction, setSelectedAction] = useState<WalletAction>("watch");

  return (
    <Tray.Root stepOptions={{ className: "bg-white" }}>
      <Tray.Trigger haptics="feedback">
        <ExampleTrigger />
      </Tray.Trigger>

      <Tray.Step key="watch-address-entry">
        <StepHeader title="New Wallet" weight="font-medium" />
        <WatchAddressChooserStep onSelectAction={setSelectedAction} />
      </Tray.Step>

      <Tray.Step
        key={`watch-address-${selectedAction}`}
        options={STEP_OPTIONS[selectedAction]}
      >
        <NextStepHeader action={selectedAction} />
        <NextStep action={selectedAction} />
      </Tray.Step>
    </Tray.Root>
  );
};
