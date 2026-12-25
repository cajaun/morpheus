import { useState } from "react";
import { Tray } from "react-native-morpheus";
import { DemoCard, DemoCopy } from "@/features/components/kit/demo-card";
import { StepButton } from "@/features/components/kit/primary-button";
import { StepHeader } from "@/features/components/kit/step-header";
import { ExampleTrigger } from "@/shared/demo/example-trigger";
import { trayDemoColors } from "@/shared/theme/tokens";
import { GREY, PURPLE } from "./colors";
import { CountryStep } from "./country-step";

// a footer that changes color between steps, a list longer than the screen and a step that slides in
export const CountryCodeTray = () => {
  const [selected, setSelected] = useState("Jamaica");

  return (
    <Tray.Root
      stepOptions={{
        className: "bg-white",
        footerStyle: { backgroundColor: trayDemoColors.white },
      }}
    >
      <Tray.Trigger haptics="feedback">
        <ExampleTrigger />
      </Tray.Trigger>

      <Tray.Step key="phone">
        <StepHeader title="Your Number" />
        <Tray.Body>
          <Tray.Section>
            <DemoCopy>
              Add a phone number so you can recover your account if you lose
              this device.
            </DemoCopy>
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <StepButton
            label="Choose Country"
            backgroundColor={GREY}
            textColor="#101318"
          />
        </Tray.Footer>
      </Tray.Step>

      {/* no height anywhere, the tray stops at its limit, the list scrolls and gets shorter while the keyboard is up */}
      <Tray.Step key="country" options={{ keyboardAware: true }}>
        <StepHeader title="Country Code" back />
        <CountryStep selected={selected} onSelect={setSelected} />
        <Tray.Footer>
          <StepButton label="Continue" backgroundColor={PURPLE} />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step key="secure" options={{ contentTransition: "slide" }}>
        <StepHeader title="Secure Account" back />
        <Tray.Body>
          <Tray.Section>
            <DemoCard
              height={260}
              color="#F1F0FF"
              tint={PURPLE}
              icon="lock.open.fill"
            />
            <DemoCopy>Face ID keeps your account safe on this device.</DemoCopy>
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <StepButton label="Secure Account" backgroundColor={PURPLE} />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step key="done" options={{ contentTransition: "slide" }}>
        <StepHeader title="All Set" back />
        <Tray.Body>
          <Tray.Section>
            <DemoCard
              height={260}
              color="#E4F8E9"
              tint="#22C766"
              icon="lock.fill"
            />
            <DemoCopy>Your number in {selected} is ready to verify.</DemoCopy>
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <StepButton label="Done" backgroundColor="#101318" action="close" />
        </Tray.Footer>
      </Tray.Step>
    </Tray.Root>
  );
};
