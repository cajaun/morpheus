import { View } from "react-native";
import { Tray, useTrayNavigation } from "react-native-morpheus";
import { updatePreferences, usePreferences } from "@/shared/preferences/store";
import {
  chooseThemeMode,
  restoreDefaults,
} from "@/shared/preferences/theme-mode";
import { Action } from "@/shared/tray/actions";
import { Group, SwitchRow } from "@/shared/tray/group";
import { tick } from "@/shared/tray/haptics";
import { Option, Options } from "@/shared/tray/option";
import { HeaderAction } from "@/shared/tray/step-header";
import { Copy, Heading } from "@/shared/tray/text";
import { OutlinedTile, TileRow } from "@/shared/tray/tile";
import { APPEARANCE_INFO, THEME_OPTIONS } from "./settings-steps";

export const HomeBody = () => {
  const { goTo } = useTrayNavigation();
  const { themeMode, haptics, previews } = usePreferences();

  return (
    <Tray.Body>
      <Tray.Section>
        <Options>
          <Option
            icon="circle.lefthalf.filled"
            title="Appearance"
            detail={
              THEME_OPTIONS.find(({ value }) => value === themeMode)?.label
            }
            onPress={() => goTo("appearance")}
          />
          <Group>
            <SwitchRow
              label="Haptics"
              detail="Taps on trays and options"
              value={haptics}
              onChange={(next) => {
                updatePreferences({ haptics: next });
                tick();
              }}
            />
            <SwitchRow
              label="Previews"
              detail="The small phone on a demo"
              value={previews}
              onChange={(next) => {
                updatePreferences({ previews: next });
                tick();
              }}
            />
          </Group>
          <Option
            icon="arrow.counterclockwise"
            title="Reset"
            detail="Go back to the defaults"
            onPress={() => goTo("reset")}
          />
        </Options>
      </Tray.Section>
    </Tray.Body>
  );
};

export const AppearanceInfoAction = () => {
  const { next } = useTrayNavigation();

  return <HeaderAction icon="info" label="About themes" onPress={next} />;
};

export const AppearanceBody = () => {
  const { themeMode } = usePreferences();

  return (
    <Tray.Body>
      <Tray.Section>
        <TileRow>
          {THEME_OPTIONS.map(({ value, icon, label }) => (
            <OutlinedTile
              key={value}
              icon={icon}
              label={label}
              selected={value === themeMode}
              onPress={() => {
                tick();
                void chooseThemeMode(value);
              }}
            />
          ))}
        </TileRow>
      </Tray.Section>
    </Tray.Body>
  );
};

export const AppearanceInfoBody = () => (
  <Tray.Body>
    <Tray.Section style={{ gap: 20 }}>
      {APPEARANCE_INFO.map(({ title, body }) => (
        <View key={title} style={{ gap: 6 }}>
          <Heading>{title}</Heading>
          <Copy>{body}</Copy>
        </View>
      ))}
    </Tray.Section>
  </Tray.Body>
);

export const ResetBody = () => (
  <Tray.Body>
    <Tray.Section>
      <Heading>Go back to the defaults</Heading>
      <Copy>
        The theme follows your phone again. Haptics and previews turn back on.
      </Copy>
    </Tray.Section>
  </Tray.Body>
);

export const ResetAction = () => {
  const { close } = useTrayNavigation();

  return (
    <Action
      label="Reset Settings"
      onPress={() => {
        void restoreDefaults();
        close();
      }}
    />
  );
};
