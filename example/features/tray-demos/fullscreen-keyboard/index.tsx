import { useState, type ReactNode } from "react";
import { Text, View } from "react-native";
import {
  Tray,
  useTrayKeyboard,
  useTrayNavigation,
  useTrayNavigationState,
  useTrayPages,
} from "react-native-morpheus";
import { trayDemoColors, trayDemoText } from "@/shared/theme/tokens";
import { ExampleTrigger } from "../shared/example-trigger";
import { trayPageInputStyle } from "../shared/input-styles";
import { OnboardingPageHeader } from "../shared/onboarding-page-header";
import { PrimaryButton } from "../shared/primary-button";
import { AaveStyleStepHeader } from "../step-footers/shared";

const STEP_OPTIONS = {
  className: "bg-white",
  footerStyle: { backgroundColor: "#FFFFFF" },
} as const;

const FULL_SCREEN_KEYBOARD_OPTIONS = {
  fullScreen: true,
  keyboardAware: true,
  shouldScaleBackground: true,
  fullScreenSafeAreaTop: true,
  fullScreenDraggable: false,
  fullScreenCloseBehavior: "returnToShell",
} as const;

const FULL_SCREEN_STEP_INDEX = 2;
const INPUT_PAGE_INDEX = 0;

const SheetTitle = ({ children }: { children: string }) => (
  <Text className="font-semibold" style={trayDemoText.Title2}>
    {children}
  </Text>
);

const PageTitle = ({ children }: { children: string }) => (
  <Text className="font-semibold" style={trayDemoText.LargeTitle}>
    {children}
  </Text>
);

const Paragraph = ({ children }: { children: string }) => (
  <Text className="text-[#7F7F7F] font-medium" style={trayDemoText.Title3}>
    {children}
  </Text>
);

const IntroStep = ({ action }: { action?: ReactNode }) => (
  <Tray.Body>
    <Tray.Section>
      <SheetTitle>Your money, in one place</SheetTitle>
      <Paragraph>
        A wallet holds your crypto and collectibles, and lets you sign in to
        apps without a password.
      </Paragraph>
    </Tray.Section>
    {action}
  </Tray.Body>
);

const SecurityStep = ({ action }: { action?: ReactNode }) => (
  <Tray.Body>
    <Tray.Section>
      <SheetTitle>Only you hold the keys</SheetTitle>
      <Paragraph>
        Your wallet is protected by a recovery phrase that never leaves this
        device. Nobody else can see it, reset it or restore it for you.
      </Paragraph>
      <Paragraph>
        We'll help you back it up once your wallet is ready. First, let's set
        it up. It takes about a minute.
      </Paragraph>
    </Tray.Section>
    {action}
  </Tray.Body>
);

const NamePage = ({
  name,
  onChangeName,
}: {
  name: string;
  onChangeName: (name: string) => void;
}) => (
  <Tray.Body style={{ flex: 1 }}>
    <Tray.Section>
      <PageTitle>Name Your Wallet</PageTitle>
      <Paragraph>Choose a nickname for your wallet.</Paragraph>
      <Tray.TextInput
        // the page mounts again when you come back to it, so the keyboard returns with it
        autoFocus
        autoCapitalize="words"
        autoCorrect={false}
        value={name}
        onChangeText={onChangeName}
        placeholder="My New Wallet"
        placeholderTextColor={trayDemoColors.secondaryText}
        style={trayPageInputStyle}
      />
      <Paragraph>Only you can see it, and you can change it later.</Paragraph>
    </Tray.Section>
  </Tray.Body>
);

const BackupPage = () => (
  <Tray.Body style={{ flex: 1 }}>
    <Tray.Section>
      <PageTitle>Back It Up</PageTitle>
      <Paragraph>
        Your recovery phrase is twelve words, in order. It is the only way to
        get your wallet back if you lose this phone.
      </Paragraph>
      <Paragraph>
        Write the words down on paper and keep them somewhere safe. Avoid
        screenshots, notes apps and email, since anyone who finds the phrase
        can take everything in your wallet.
      </Paragraph>
      <Paragraph>
        You can also save an encrypted backup to iCloud and unlock it with a
        password you choose.
      </Paragraph>
    </Tray.Section>
  </Tray.Body>
);

const SafetyPage = () => (
  <Tray.Body style={{ flex: 1 }}>
    <Tray.Section>
      <PageTitle>Stay Safe</PageTitle>
      <Paragraph>
        We will never ask for your recovery phrase. If someone does, it is a
        scam, even if they say they work here.
      </Paragraph>
      <Paragraph>
        Read each request before you approve it. Check the app's name, what it
        wants to do and how much it can spend.
      </Paragraph>
      <Paragraph>
        Transactions can't be undone, so send a small amount first when you
        pay a new address.
      </Paragraph>
    </Tray.Section>
  </Tray.Body>
);

const ReadyStep = ({ action }: { action?: ReactNode }) => (
  <Tray.Body>
    <Tray.Section>
      <SheetTitle>You're all set</SheetTitle>
      <Paragraph>
        Your new wallet is ready. Add some funds to get started, or take a look
        around first.
      </Paragraph>
    </Tray.Section>
    {action}
  </Tray.Body>
);

// Continue moves through the pages, then on to the next step
const useContinue = (leavesInput: boolean) => {
  const { next } = useTrayNavigation();
  const { dismiss } = useTrayKeyboard();

  return () => {
    // the next page has no field, so the keyboard leaves as the page does
    if (leavesInput) {
      dismiss();
    }

    next();
  };
};

// the tray's one footer, on every sheet step and fullscreen page
const FlowFooter = () => {
  const { index, total, pageIndex } = useTrayNavigationState();
  const { close } = useTrayNavigation();
  const handleContinue = useContinue(
    index === FULL_SCREEN_STEP_INDEX && pageIndex === INPUT_PAGE_INDEX,
  );
  const isLastStep = index >= total - 1;

  return (
    <Tray.Footer>
      <PrimaryButton
        label={isLastStep ? "Done" : "Continue"}
        onPress={isLastStep ? close : handleContinue}
      />
    </Tray.Footer>
  );
};

// a sheet step's own button, for the tray without a footer
const StepButton = ({ last = false }: { last?: boolean }) => {
  const { close, next } = useTrayNavigation();

  return (
    <View style={{ paddingBottom: 28 }}>
      <PrimaryButton
        label={last ? "Done" : "Continue"}
        onPress={last ? close : next}
      />
    </View>
  );
};

// the fullscreen pages' own button, for the tray without a footer
const PagesButton = () => {
  const { pageIndex } = useTrayPages();
  const handleContinue = useContinue(pageIndex === INPUT_PAGE_INDEX);

  return (
    <View style={{ paddingHorizontal: 28, paddingBottom: 36 }}>
      <PrimaryButton label="Continue" onPress={handleContinue} />
    </View>
  );
};

const WalletPages = ({ ownsButton = false }: { ownsButton?: boolean }) => {
  // held above the pages, a page unmounts when you leave it
  const [name, setName] = useState("");

  return (
    <Tray.Pages>
      <Tray.Page className="flex-1">
        <NamePage name={name} onChangeName={setName} />
      </Tray.Page>
      <Tray.Page className="flex-1">
        <BackupPage />
      </Tray.Page>
      <Tray.Page className="flex-1">
        <SafetyPage />
      </Tray.Page>
      {ownsButton ? (
        <Tray.Pages.Footer>
          <PagesButton />
        </Tray.Pages.Footer>
      ) : null}
    </Tray.Pages>
  );
};

// a stable element so the footer keeps its identity across renders
const FLOW_FOOTER = <FlowFooter />;

// the tray's footer stays on screen into fullscreen and rises with the keyboard
export const FullScreenKeyboardFooterTray = () => (
  <Tray.Root stepOptions={STEP_OPTIONS} footer={FLOW_FOOTER}>
    <Tray.Trigger haptics="feedback">
      <ExampleTrigger label="Create Wallet" />
    </Tray.Trigger>

    <Tray.Step key="intro">
      <AaveStyleStepHeader title="New Wallet" first />
      <IntroStep />
    </Tray.Step>

    <Tray.Step key="security">
      <AaveStyleStepHeader title="Security" />
      <SecurityStep />
    </Tray.Step>

    <Tray.Step key="create" options={FULL_SCREEN_KEYBOARD_OPTIONS}>
      <OnboardingPageHeader />
      <WalletPages />
    </Tray.Step>

    <Tray.Step key="ready">
      <AaveStyleStepHeader title="Wallet Ready" />
      <ReadyStep />
    </Tray.Step>
  </Tray.Root>
);

// the same flow without a tray footer, each step and the pages bring their own button
export const FullScreenKeyboardPageButtonTray = () => (
  <Tray.Root stepOptions={STEP_OPTIONS}>
    <Tray.Trigger haptics="feedback">
      <ExampleTrigger label="Create Wallet Page Button" />
    </Tray.Trigger>

    <Tray.Step key="intro">
      <AaveStyleStepHeader title="New Wallet" first />
      <IntroStep action={<StepButton />} />
    </Tray.Step>

    <Tray.Step key="security">
      <AaveStyleStepHeader title="Security" />
      <SecurityStep action={<StepButton />} />
    </Tray.Step>

    <Tray.Step key="create" options={FULL_SCREEN_KEYBOARD_OPTIONS}>
      <OnboardingPageHeader />
      <WalletPages ownsButton />
    </Tray.Step>

    <Tray.Step key="ready">
      <AaveStyleStepHeader title="Wallet Ready" />
      <ReadyStep action={<StepButton last />} />
    </Tray.Step>
  </Tray.Root>
);
