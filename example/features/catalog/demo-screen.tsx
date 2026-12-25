import { useState } from "react";
import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { Demo } from "@/shared/demo/types";
import { TraySkeleton, useSkeletonLoop } from "@/shared/skeleton";
import { useDemoTheme } from "@/shared/theme/demo-theme";
import { FormSection, FormValue } from "./form";
import { useHeaderHeight } from "./use-header-height";

// room the drawing leaves for its ring, its caption and some air
const STAGE_INSET = 72;

// a drawing of the tray on a stage, what the demo shows in a card and the button that opens it
export const DemoScreen = ({ demo }: { demo: Demo }) => {
  const theme = useDemoTheme();
  const headerHeight = useHeaderHeight();
  const { width, height } = useWindowDimensions();
  const [stageHeight, setStageHeight] = useState(0);
  const loop = useSkeletonLoop(demo.steps.length);
  const Content = demo.component;

  // a scene is a whole screen of its own and places its trigger itself
  if (demo.scene) {
    return <Content />;
  }

  return (
    <SafeAreaView
      edges={["left", "right", "bottom"]}
      style={{ flex: 1, backgroundColor: theme.background }}
    >
      <View style={[styles.page, { paddingTop: headerHeight }]}>
        <View
          onLayout={(event) => setStageHeight(event.nativeEvent.layout.height)}
          style={styles.stage}
        >
          {stageHeight > 0 ? (
            <TraySkeleton
              steps={demo.steps}
              loop={loop}
              expands={demo.expands}
              maxHeight={stageHeight - STAGE_INSET}
            />
          ) : null}
          {demo.caption ? (
            <Text style={[styles.caption, { color: theme.accent }]}>
              {demo.caption}
            </Text>
          ) : null}
        </View>

        <FormSection
          style={{
            backgroundColor: theme.panel,
            borderRadius: Math.max(28, Math.min(36, width * 0.075)),
          }}
        >
          {demo.details.map(([label, value]) => (
            <FormValue key={label} label={label} value={value} />
          ))}
        </FormSection>

        {/* the drawing holds from the first touch, before the tray starts to render */}
        <View
          onTouchStart={loop.hold}
          onTouchEnd={loop.release}
          onTouchCancel={loop.release}
          style={{ marginTop: Math.max(14, Math.min(18, height * 0.022)) }}
        >
          <Content />
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  page: {
    flex: 1,
    paddingHorizontal: 24,
  },
  stage: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
  },
  caption: {
    fontFamily: "Sf-semibold",
    fontSize: 15,
    lineHeight: 20,
    marginTop: 14,
    textAlign: "center",
  },
});
