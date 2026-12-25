import { useState } from "react";
import { Tray } from "react-native-morpheus";
import { trayPageInputStyle } from "@/features/components/kit/input-styles";
import { trayDemoColors } from "@/shared/theme/tokens";
import { PagesButton } from "./actions";
import { PageTitle, Paragraph } from "./text";

const NamePage = ({
  name,
  onChangeName,
}: {
  name: string;
  onChangeName: (name: string) => void;
}) => (
  <Tray.Body style={{ flex: 1 }}>
    <Tray.Section>
      <PageTitle>Enter something here</PageTitle>
      <Paragraph>Just enter something</Paragraph>
      <Tray.TextInput
        // the page mounts again when you come back to it, so the keyboard returns with it
        autoFocus
        autoCapitalize="words"
        autoCorrect={false}
        value={name}
        onChangeText={onChangeName}
        placeholder="My New Wallet"
        placeholderTextColor={trayDemoColors.secondaryText}
        style={trayPageInputStyle}
      />
      <Paragraph>Only you can see it, and you can change it later.</Paragraph>
    </Tray.Section>
  </Tray.Body>
);

const BackupPage = () => (
  <Tray.Body style={{ flex: 1 }}>
    <Tray.Section>
      <PageTitle>Something just to view</PageTitle>
      <Paragraph>
        Lorem ipsum dolor, sit amet consectetur adipisicing elit. Quidem quia
        cupiditate facilis minus porro. Consectetur, aut? Expedita veniam
        aliquam possimus eos quidem voluptatum vel enim doloremque. Asperiores,
        corrupti. Labore, cum.
      </Paragraph>
      <Paragraph>
        Nobis, harum. Eos corporis temporibus officia at voluptatibus saepe
        omnis iure, nam modi! Dicta eum magni nihil, similique quasi beatae rem,
        ex cumque molestias debitis magnam assumenda earum maiores dolore! Non
        reiciendis doloremque officiis maiores optio quisquam fuga molestiae
        eius delectus! Perferendis excepturi id deleniti vitae, magni tenetur ad
        qui provident voluptate alias ullam dignissimos esse quas, corrupti
        cupiditate officiis? ?
      </Paragraph>
      <Paragraph>
        Natus distinctio libero dicta. Alias eaque culpa exercitationem et animi
        temporibus cumque enim, explicabo quidem maxime aliquid voluptas
        obcaecati nobis rerum velit
      </Paragraph>
    </Tray.Section>
  </Tray.Body>
);

const SafetyPage = () => (
  <Tray.Body style={{ flex: 1 }}>
    <Tray.Section>
      <PageTitle>Stay Safe</PageTitle>
      <Paragraph>
        We will never ask for your recovery phrase. If someone does, it is a
        scam, even if they say they work here.
      </Paragraph>
      <Paragraph>
        Read each request before you approve it. Check the app's name, what it
        wants to do and how much it can spend.
      </Paragraph>
      <Paragraph>
        Transactions can't be undone, so send a small amount first when you pay
        a new address.
      </Paragraph>
    </Tray.Section>
  </Tray.Body>
);

export const WalletPages = ({
  ownsButton = false,
}: {
  ownsButton?: boolean;
}) => {
  // held above the pages, a page unmounts when you leave it
  const [name, setName] = useState("");

  return (
    <Tray.Pages>
      <Tray.Page className="flex-1">
        <NamePage name={name} onChangeName={setName} />
      </Tray.Page>
      <Tray.Page className="flex-1">
        <BackupPage />
      </Tray.Page>
      <Tray.Page className="flex-1">
        <SafetyPage />
      </Tray.Page>
      {ownsButton ? (
        <Tray.Pages.Footer>
          <PagesButton />
        </Tray.Pages.Footer>
      ) : null}
    </Tray.Pages>
  );
};
