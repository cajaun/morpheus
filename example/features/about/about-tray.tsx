import { Tray } from "react-native-morpheus";
import { NavigationTrigger } from "@/shared/demo/navigation-trigger";
import { FinishAction } from "@/shared/tray/actions";
import { StepHeader } from "@/shared/tray/step-header";
import { Copy, Heading } from "@/shared/tray/text";
import { useTrayStepOptions } from "@/shared/tray/theme";

export const AboutTray = () => (
  <Tray.Root stepOptions={useTrayStepOptions()}>
    <NavigationTrigger icon="info" label="About Morpheus" />

    <Tray.Step key="about">
      <StepHeader title="About Morpheus" />
      <Tray.Body>
        <Tray.Section>
          <Heading>Trays that change shape</Heading>
          <Copy>
            Morpheus is a tray library for React Native. You write the steps,
            and it moves the tray from one to the next.
          </Copy>
          <Copy>
            You can grow a tray into a full page, bring up the keyboard with it
            or open a second tray on top.
          </Copy>
        </Tray.Section>
      </Tray.Body>
      <Tray.Footer>
        <FinishAction label="Got It" />
      </Tray.Footer>
    </Tray.Step>
  </Tray.Root>
);
