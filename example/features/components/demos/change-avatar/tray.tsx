import { Tray } from "react-native-morpheus";
import { StepHeader } from "@/features/components/kit/step-header";
import { ExampleTrigger } from "@/shared/demo/example-trigger";
import { trayDemoColors } from "@/shared/theme/tokens";
import { UseEmojiBody } from "./emoji-step";
import { ChangeAvatarOptionsStep } from "./options-step";

export const ChangeAvatarTray = () => (
  <Tray.Root
    stepOptions={{
      className: "bg-white",
      footerStyle: { backgroundColor: trayDemoColors.white },
    }}
  >
    <Tray.Trigger haptics="feedback">
      <ExampleTrigger />
    </Tray.Trigger>

    <Tray.Step>
      <StepHeader title="Change Avatar" />
      <ChangeAvatarOptionsStep />
    </Tray.Step>

    <Tray.Step>
      <StepHeader title="Use Emoji" back />
      <UseEmojiBody />
    </Tray.Step>
  </Tray.Root>
);
