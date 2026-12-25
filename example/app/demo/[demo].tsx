import { Stack, useLocalSearchParams } from "expo-router";
import { DemoScreen } from "@/features/catalog/demo-screen";
import { findDemo } from "@/features/catalog/demos";

export default function DemoRoute() {
  const { demo: id } = useLocalSearchParams<{ demo?: string }>();
  const demo = findDemo(id);

  return (
    <>
      <Stack.Screen
        options={{ title: demo.label, headerShown: demo.scene !== "bare" }}
      />
      {/* each demo starts from a closed tray and its own state */}
      <DemoScreen key={demo.id} demo={demo} />
    </>
  );
}
