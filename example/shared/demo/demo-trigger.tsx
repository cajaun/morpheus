import type { ComponentProps } from "react";
import { Tray } from "react-native-morpheus";
import { usePreferences } from "@/shared/preferences/store";
import { ExampleTrigger } from "./example-trigger";

export const DemoTrigger = (props: ComponentProps<typeof ExampleTrigger>) => (
  <Tray.Trigger haptics={usePreferences().haptics && "feedback"}>
    <ExampleTrigger {...props} />
  </Tray.Trigger>
);
