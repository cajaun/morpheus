import { View } from "react-native";
import { Tray, useTrayNavigation } from "react-native-morpheus";
import { HeaderIconButton } from "@/features/components/kit/step-header";
import { MUTED_TEXT, TOP_BACKGROUND } from "./colors";

export const AddStablecoinsHeader = () => {
  const { close } = useTrayNavigation();

  return (
    <Tray.Header
      style={{
        backgroundColor: TOP_BACKGROUND,
        marginHorizontal: -28,
        paddingHorizontal: 28,
      }}
    >
      <Tray.HeaderRow
        right={
          <HeaderIconButton icon="xmark" color={MUTED_TEXT} onPress={close} />
        }
      >
        <View />
      </Tray.HeaderRow>
    </Tray.Header>
  );
};
