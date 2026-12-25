import { Tray, useTrayNavigation } from "react-native-morpheus";
import type { WalletAction } from "./types";
import { WalletActionRow } from "./wallet-action-row";

export const WatchAddressChooserStep = ({
  onSelectAction,
}: {
  onSelectAction: (action: WalletAction) => void;
}) => {
  const { next } = useTrayNavigation();

  return (
    <Tray.Body>
      <Tray.Section>
        <WalletActionRow
          icon="plus"
          iconColor="#3590FF"
          label="Create New"
          description="Create a fresh address with no previous history."
          onPress={() => {
            onSelectAction("create");
            next();
          }}
        />

        <WalletActionRow
          icon="arrow.clockwise"
          iconColor="#3DCA46"
          label="Add Existing"
          description="Add an existing wallet by importing or restoring."
          onPress={() => {
            onSelectAction("existing");
            next();
          }}
        />

        <WalletActionRow
          icon="binoculars.fill"
          iconColor="#62778B"
          label="Watch"
          description="Keep track of a wallet using an address or ENS name."
          onPress={() => {
            onSelectAction("watch");
            next();
          }}
        />
      </Tray.Section>
    </Tray.Body>
  );
};
