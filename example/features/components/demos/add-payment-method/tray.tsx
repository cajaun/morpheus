import { useState } from "react";
import { Tray } from "react-native-morpheus";
import { StepHeader } from "@/features/components/kit/step-header";
import { ExampleTrigger } from "@/shared/demo/example-trigger";
import { AddressDetailsStep } from "./address-details-step";
import { MUTED } from "./colors";
import { AddPaymentCurrencyStep } from "./currency-step";
import { AddPaymentGhoStep } from "./deposit-step";
import { AddPaymentMethodStep } from "./method-step";
import { AddPaymentNetworkStep } from "./network-step";
import {
  AddPaymentStablecoinsStep,
  StablecoinsHeader,
} from "./stablecoins-step";
import { AddWalletAddressStep } from "./wallet-address-step";

export const AddPaymentMethodTray = () => {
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
        <AddPaymentMethodStep />
      </Tray.Step>

      <Tray.Step key="add-stablecoins" options={{ className: "bg-[#FCFBFB]" }}>
        <StablecoinsHeader />
        <AddPaymentStablecoinsStep />
      </Tray.Step>

      <Tray.Step key="currency">
        <StepHeader title="Currency" back iconColor={MUTED} />
        <AddPaymentCurrencyStep />
      </Tray.Step>

      <Tray.Step key="network">
        <StepHeader title="Network" back iconColor={MUTED} />
        <AddPaymentNetworkStep />
      </Tray.Step>

      <Tray.Step key="add-gho">
        <StepHeader title="Add GHO" back iconColor={MUTED} />
        <AddPaymentGhoStep />
      </Tray.Step>

      <Tray.Step
        key="wallet-address"
        options={{
          keyboardAware: true,
        }}
      >
        <StepHeader title="Add Wallet Address" back />
        <AddWalletAddressStep address={address} onChangeAddress={setAddress} />
      </Tray.Step>

      <Tray.Step
        key="address-details"
        options={{
          keyboardAware: true,
        }}
      >
        <StepHeader title="Address Details" back />
        <AddressDetailsStep address={address} onChangeAddress={setAddress} />
      </Tray.Step>
    </Tray.Root>
  );
};
