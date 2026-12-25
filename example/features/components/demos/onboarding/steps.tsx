import { Text } from "react-native";
import { Tray } from "react-native-morpheus";
import { trayDemoText } from "@/shared/theme/tokens";

export const FirstStep = () => {
  return (
    <Tray.Body>
      <Tray.Section>
        <Text className="font-semibold" style={trayDemoText.Title2}>
          This is a test title
        </Text>

        <Text
          className="text-[#7F7F7F] font-medium"
          style={trayDemoText.Title3}
        >
          This is some example test that spans over multiple lines bla bla bla
          test test test many wods. this is a new sentence and we'll see how
          that fares too.
        </Text>
      </Tray.Section>
    </Tray.Body>
  );
};

export const SecondStep = () => {
  return (
    <Tray.Body>
      <Tray.Section>
        <Text className="font-semibold" style={trayDemoText.Title2}>
          Different heading
        </Text>

        <Text
          className="text-[#7F7F7F] font-medium"
          style={trayDemoText.Title3}
        >
          Here's a lot more text. Lorem ipsum dolor amet. Lorem ipsum dolor
          amet. Lorem ipsum dolor amet. Lorem ipsum dolor amet. Lorem ipsum
          dolor amet. Lorem ipsum dolor amet.
        </Text>

        <Text
          className="text-[#7F7F7F] font-medium"
          style={trayDemoText.Title3}
        >
          This is some example test that spans over multiple lines bla bla bla
          test test test many wods. this is a new sentence and we'll see how
          that fares too.
        </Text>
      </Tray.Section>
    </Tray.Body>
  );
};

export const FourthStep = () => {
  return (
    <Tray.Body>
      <Tray.Section>
        <Text className="font-semibold" style={trayDemoText.Title2}>
          Last Heading
        </Text>

        <Text
          className="text-[#7F7F7F] font-medium"
          style={trayDemoText.Title3}
        >
          Here's a lot more text. Lorem ipsum dolor amet. Lorem ipsum dolor
          amet. Lorem ipsum dolor amet. Lorem ipsum dolor amet. Lorem ipsum
          dolor amet. Lorem ipsum dolor amet.
        </Text>

        <Text
          className="text-[#7F7F7F] font-medium"
          style={trayDemoText.Title3}
        >
          Lorem ipsum dolor sit amet, consectetur adipisicing elit. Laborum hic
          ut excepturi, aut eum obcaecati repudiandae! Aliquam expedita, minima,
          ducimus obcaecati excepturi maiores porro rerum ipsam doloremque error
          numquam omnis.
        </Text>
      </Tray.Section>
    </Tray.Body>
  );
};
