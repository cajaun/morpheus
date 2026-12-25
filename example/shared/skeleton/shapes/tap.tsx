import { type ReactNode, useRef } from "react";
import { View } from "react-native";
import { useDrawing } from "../player/drawing-context";

// marks what the tap that leaves this step lands on
export const Tap = ({ children }: { children: ReactNode }) => {
  const ref = useRef<View>(null);
  const { frameRef, onTap } = useDrawing();

  return (
    <View
      ref={ref}
      collapsable={false}
      onLayout={() => {
        if (frameRef.current) {
          ref.current?.measureLayout(frameRef.current, (x, y, width, height) =>
            onTap({ x: x + width / 2, y: y + height / 2 }),
          );
        }
      }}
    >
      {children}
    </View>
  );
};
