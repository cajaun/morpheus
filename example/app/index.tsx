import { Stack } from "expo-router";
import { CatalogScreen } from "@/features/catalog/catalog-screen";

export default function Index() {
  return (
    <>
      <Stack.Screen options={{ title: "Morpheus demos" }} />
      <CatalogScreen />
    </>
  );
}
