import { Text } from "react-native";
import { Tray } from "react-native-morpheus";
import { StepHeader } from "@/features/components/kit/step-header";
import { ExampleTrigger } from "@/shared/demo/example-trigger";
import { trayDemoText } from "@/shared/theme/tokens";
import { AaveFooter } from "./footer";

export const AaveExample = () => {
  return (
    <Tray.Root
      stepOptions={{
        className: "bg-white",
        footerStyle: { backgroundColor: "#FFFFFF" },
      }}
      footer={<AaveFooter />}
    >
      <Tray.Trigger haptics="feedback">
        <ExampleTrigger />
      </Tray.Trigger>

      <Tray.Step>
        <StepHeader title="Content One" />

        <Tray.Body>
          <Tray.Section>
            <Text className="font-bold" style={trayDemoText.Title2}>
              This is a test title
            </Text>

            <Text
              className="text-black font-normal"
              style={trayDemoText.Title2}
            >
              This is some example test that spans over multiple lines bla bla
              bla test test test many wods. this is a new sentence and we'll see
              how that fares too.
            </Text>
          </Tray.Section>
        </Tray.Body>
      </Tray.Step>

      <Tray.Step>
        <StepHeader title="Content Two" back />
        <Tray.Body>
          <Tray.Section>
            <Text className="font-bold" style={trayDemoText.Title2}>
              Different heading
            </Text>

            <Text
              className="text-black font-normal"
              style={trayDemoText.Title2}
            >
              Here's a lot more text. Lorem ipsum dolor amet. Lorem ipsum dolor
              amet. Lorem ipsum dolor amet. Lorem ipsum dolor amet. Lorem ipsum
              dolor amet. Lorem ipsum dolor amet.
            </Text>

            <Text
              className="text-black font-normal"
              style={trayDemoText.Title2}
            >
              This is some example test that spans over multiple lines bla bla
              bla test test test many wods. this is a new sentence and we'll see
              how that fares too.
            </Text>
          </Tray.Section>
        </Tray.Body>
      </Tray.Step>

      <Tray.Step>
        <StepHeader title="Content Three" back />
        <Tray.Body>
          <Tray.Section>
            <Text className="font-bold" style={trayDemoText.Title2}>
              Another heading
            </Text>

            <Text
              className="text-black font-normal"
              style={trayDemoText.Title2}
            >
              Lorem ipsum dolor amet. Lorem ipsum dolor amet. Lorem ipsum dolor
              amet. Lorem ipsum dolor amet. Lorem ipsum dolor amet.
            </Text>

            <Text
              className="text-black font-normal"
              style={trayDemoText.Title2}
            >
              This is some example test that spans over multiple lines bla bla
              bla test test test many wods. this is a new sentence and we'll see
              how that fares too.
            </Text>
          </Tray.Section>
        </Tray.Body>
      </Tray.Step>
    </Tray.Root>
  );
};
