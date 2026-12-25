import { useState } from "react";
import { Tray, useTrayNavigation } from "react-native-morpheus";
import { AddressDetailsStep } from "@/features/components/demos/add-payment-method/address-details-step";
import { PURPLE } from "@/features/components/demos/add-payment-method/colors";
import { AddPaymentMethodStep } from "@/features/components/demos/add-payment-method/method-step";
import { AddWalletAddressStep } from "@/features/components/demos/add-payment-method/wallet-address-step";
import { PrimaryButton } from "@/features/components/kit/primary-button";
import { StepHeader } from "@/features/components/kit/step-header";
import { ExampleTrigger } from "@/shared/demo/example-trigger";

const WalletFooterButton = ({ step }: { step: "address" | "details" }) => {
  const { next, close } = useTrayNavigation();

  return step === "address" ? (
    <PrimaryButton backgroundColor={PURPLE} label="Next" onPress={next} />
  ) : (
    <PrimaryButton
      backgroundColor={PURPLE}
      label="Add Wallet"
      onPress={close}
    />
  );
};

export const AddPaymentMethodKeyboardTray = () => {
  const [address, setAddress] = useState("");

  return (
    <Tray.Root
      stepOptions={{
        className: "bg-white",
      }}
    >
      <Tray.Trigger haptics="feedback">
        <ExampleTrigger />
      </Tray.Trigger>

      <Tray.Step key="payment-methods">
        <StepHeader title="Add Payment Method" />
        <AddPaymentMethodStep bankAccountEnabled={false} />
      </Tray.Step>

      <Tray.Step
        key="wallet-address"
        options={{
          keyboardAware: true,
          keyboardType: "ascii-capable",
        }}
      >
        <StepHeader title="Add Wallet Address" back />
        <AddWalletAddressStep
          address={address}
          onChangeAddress={setAddress}
          showAction={false}
        />
        <Tray.Footer>
          <WalletFooterButton step="address" />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step
        key="address-details"
        options={{
          keyboardAware: true,
        }}
      >
        <StepHeader title="Address Details" back />
        <AddressDetailsStep
          address={address}
          onChangeAddress={setAddress}
          showAction={false}
        />
        <Tray.Footer>
          <WalletFooterButton step="details" />
        </Tray.Footer>
      </Tray.Step>
    </Tray.Root>
  );
};
