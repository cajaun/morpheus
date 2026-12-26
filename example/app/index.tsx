import { Stack } from "expo-router";
import { AboutTray } from "@/features/about/about-tray";
import { CatalogScreen } from "@/features/catalog/catalog-screen";
import { SettingsTray } from "@/features/settings/settings-tray";

export default function Index() {
  return (
    <>
      <Stack.Screen
        options={{
          title: "Morpheus demos",
          headerLeft: () => <SettingsTray />,
          headerRight: () => <AboutTray />,
        }}
      />
      <CatalogScreen />
    </>
  );
}
