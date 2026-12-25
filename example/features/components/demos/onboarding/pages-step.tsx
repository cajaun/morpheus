import { Text } from "react-native";
import { Tray } from "react-native-morpheus";
import { trayDemoText } from "@/shared/theme/tokens";

export const ThirdStep = () => {
  return (
    <Tray.Pages>
      <Tray.Page className="flex-1">
        <Tray.Body style={{ flex: 1 }}>
          <Tray.Section>
            <Text className="font-semibold" style={trayDemoText.LargeTitle}>
              Content Three A
            </Text>
            <Text
              className="text-[#7F7F7F] font-medium"
              style={trayDemoText.Title3}
            >
              Here's a lot more text. Lorem ipsum dolor amet. Lorem ipsum dolor
              amet. Lorem ipsum dolor amet. Lorem ipsum dolor amet.
            </Text>
            <Text
              className="text-[#7F7F7F] font-medium"
              style={trayDemoText.Title3}
            >
              Lorem ipsum dolor sit amet, consectetur adipisicing elit. Laborum
              hic ut excepturi, aut eum obcaecati repudiandae! Aliquam expedita,
              minima.
            </Text>

            <Text
              className="text-[#7F7F7F] font-medium"
              style={trayDemoText.Title3}
            >
              Lorem ipsum dolor sit amet, consectetur adipisicing elit. Atque,
              esse blanditiis. Est ipsum temporibus quis esse dolores similique
              amet doloribus adipisci modi ullam rerum itaque tempore
              perferendis id unde aperiam libero facilis, repellendus tempora
              velit. Dolores iste ipsam molestiae harum?
            </Text>
          </Tray.Section>
        </Tray.Body>
      </Tray.Page>

      <Tray.Page className="flex-1">
        <Tray.Body style={{ flex: 1 }}>
          <Tray.Section>
            <Text className="font-semibold" style={trayDemoText.LargeTitle}>
              Content Three B
            </Text>
            <Text
              className="text-[#7F7F7F] font-medium"
              style={trayDemoText.Title3}
            >
              This is the second fullscreen page. Keep tapping Continue to move
              through the built-in tray pages flow.
            </Text>
            <Text
              className="text-[#7F7F7F] font-medium"
              style={trayDemoText.Title3}
            >
              Quisquam placeat praesentium at delectus veritatis, adipisci sint
              atque deserunt velit rem laborum neque minus doloribus.
            </Text>
            <Text
              className="text-[#7F7F7F] font-medium"
              style={trayDemoText.Title3}
            >
              Each page keeps the same structure so the progress indicator is
              easy to follow while the content changes underneath it.
            </Text>
            <Text
              className="text-[#7F7F7F] font-medium"
              style={trayDemoText.Title3}
            >
              Take a moment to read through the details before moving on to the
              next part of the onboarding flow.
            </Text>
          </Tray.Section>
        </Tray.Body>
      </Tray.Page>

      <Tray.Page className="flex-1">
        <Tray.Body style={{ flex: 1 }}>
          <Tray.Section>
            <Text className="font-semibold" style={trayDemoText.LargeTitle}>
              Content Three C
            </Text>
            <Text
              className="text-[#7F7F7F] font-medium"
              style={trayDemoText.Title3}
            >
              Final fullscreen page before returning to shell and going to
              Content Four.
            </Text>
            <Text
              className="text-[#7F7F7F] font-medium"
              style={trayDemoText.Title3}
            >
              This is some example test that spans over multiple lines bla bla
              bla test test many words. This is a new sentence and we'll see how
              that fares too.
            </Text>
            <Text
              className="text-[#7F7F7F] font-medium"
              style={trayDemoText.Title3}
            >
              The extra room on this page gives the shell a more substantial
              content change when the fullscreen pages move from one to the
              next.
            </Text>
            <Text
              className="text-[#7F7F7F] font-medium"
              style={trayDemoText.Title3}
            >
              When you're ready, continue to the final page and review the
              information before returning to the regular tray.
            </Text>
          </Tray.Section>
        </Tray.Body>
      </Tray.Page>

      <Tray.Page className="flex-1">
        <Tray.Body style={{ flex: 1 }}>
          <Tray.Section>
            <Text className="font-semibold" style={trayDemoText.LargeTitle}>
              Content Three D
            </Text>
            <Text
              className="text-[#7F7F7F] font-medium"
              style={trayDemoText.Title3}
            >
              This is the fourth fullscreen page in the onboarding sequence.
            </Text>
            <Text
              className="text-[#7F7F7F] font-medium"
              style={trayDemoText.Title3}
            >
              The progress indicator should now show four items and keep the
              active page emphasized as you continue through the flow.
            </Text>
            <Text
              className="text-[#7F7F7F] font-medium"
              style={trayDemoText.Title3}
            >
              This final page closes out the fullscreen portion of onboarding
              and leaves the next action ready at the bottom of the tray.
            </Text>
            <Text
              className="text-[#7F7F7F] font-medium"
              style={trayDemoText.Title3}
            >
              Review the summary, then continue when the setup looks right.
            </Text>
          </Tray.Section>
        </Tray.Body>
      </Tray.Page>
    </Tray.Pages>
  );
};
