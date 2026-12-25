import type { ReactNode } from "react";
import { Tray } from "react-native-morpheus";
import { Paragraph, SheetTitle } from "./text";

export const IntroStep = ({ action }: { action?: ReactNode }) => (
  <Tray.Body>
    <Tray.Section>
      <SheetTitle>I have no idea what to put here</SheetTitle>
      <Paragraph>
        lorem ipsum dolor sit amet, consectetur adipiscing elit. Donec a diam
        lectus
      </Paragraph>
    </Tray.Section>
    {action}
  </Tray.Body>
);

export const SecurityStep = ({ action }: { action?: ReactNode }) => (
  <Tray.Body>
    <Tray.Section>
      <SheetTitle>I still have no idea</SheetTitle>
      <Paragraph>
        Lorem ipsum dolor sit amet consectetur adipisicing elit. Quidem commodi
        veritatis in corporis? Debitis quo doloremque omnis dolore amet adipisci
        nobis quibusdam?
      </Paragraph>
      <Paragraph>
        Doloribus nemo cumque quasi voluptate? Quidem, corporis labore!
        Inventore accusamus ipsa soluta rem nihil, beatae necessitatibus, velit
        ea laborum, pariatur ducimus tenetur?
      </Paragraph>
    </Tray.Section>
    {action}
  </Tray.Body>
);

export const ReadyStep = ({ action }: { action?: ReactNode }) => (
  <Tray.Body>
    <Tray.Section>
      <SheetTitle>You're all set</SheetTitle>
      <Paragraph>
        Your new wallet is ready. Add some funds to get started, or take a look
        around first.
      </Paragraph>
    </Tray.Section>
    {action}
  </Tray.Body>
);
