import { Tray } from "react-native-morpheus";
import { NavigationTrigger } from "@/shared/demo/navigation-trigger";
import { StepHeader } from "@/shared/tray/step-header";
import { useTrayStepOptions } from "@/shared/tray/theme";
import {
  AppearanceBody,
  AppearanceInfoAction,
  AppearanceInfoBody,
  HomeBody,
  ResetAction,
  ResetBody,
} from "./settings-bodies";

export const SettingsTray = () => (
  <Tray.Root stepOptions={useTrayStepOptions()}>
    <NavigationTrigger icon="gearshape.fill" label="Settings" />

    <Tray.Step key="home">
      <StepHeader title="Settings" />
      <HomeBody />
    </Tray.Step>

    <Tray.Step key="appearance">
      <StepHeader title="Appearance" back right={<AppearanceInfoAction />} />
      <AppearanceBody />
    </Tray.Step>

    <Tray.Step key="appearance-info">
      <StepHeader title="Themes" back />
      <AppearanceInfoBody />
    </Tray.Step>

    <Tray.Step key="reset">
      <StepHeader title="Reset" back="home" />
      <ResetBody />
      <Tray.Footer>
        <ResetAction />
      </Tray.Footer>
    </Tray.Step>
  </Tray.Root>
);
