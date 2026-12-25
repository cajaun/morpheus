import { type ReactNode, useMemo, useRef } from "react";
import { View } from "react-native";
import type { SharedValue } from "react-native-reanimated";
import {
  BUTTON_HEIGHT,
  FOOTER_GAP,
  HEADER_BUTTON,
  HEADER_TOP,
  ITEM_GAP,
  KEYBOARD_HEIGHT,
  maxSheetHeight,
  PHONE_HEIGHT,
  PHONE_WIDTH,
  SCREEN_BUTTON_BOTTOM,
  SCREEN_HEADER_GAP,
  SCREEN_PADDING,
  SECTION_BOTTOM,
  SECTION_TOP,
  SHEET_BUTTON_BOTTOM,
  SHEET_HEADER_GAP,
  SHEET_MARGIN,
  SHEET_PADDING,
} from "../metrics";
import { useSkeletonColors } from "../colors";
import { Dot } from "../shapes/blocks";
import { Bar } from "../shapes/text";
import type { SkeletonStep } from "../types";
import { DrawingContext } from "./drawing-context";
import type { Point } from "./track";

type Frame = Pick<
  SkeletonStep,
  | "back"
  | "body"
  | "footer"
  | "info"
  | "keyboard"
  | "page"
  | "screen"
  | "scrolls"
  | "title"
>;

const HeaderRow = ({
  left,
  right,
  children,
  start = false,
}: {
  left: ReactNode;
  right: ReactNode;
  children: ReactNode;
  // the title starts at the left edge when there is no button on that side
  start?: boolean;
}) => (
  <View
    style={{
      alignItems: "center",
      flexDirection: "row",
      height: HEADER_BUTTON,
      justifyContent: "space-between",
    }}
  >
    {start ? null : (left ?? <View style={{ width: HEADER_BUTTON }} />)}
    {children}
    {right ?? <View style={{ width: HEADER_BUTTON }} />}
  </View>
);

const PageMarks = ({ index, count }: NonNullable<SkeletonStep["page"]>) => {
  const colors = useSkeletonColors();

  return (
    <View style={{ flexDirection: "row", gap: 5 }}>
      {Array.from({ length: count }, (_, mark) => (
        <View
          key={mark}
          style={{
            backgroundColor: mark === index ? colors.accent : colors.strong,
            borderRadius: 3,
            height: 5,
            width: mark === index ? 28 : 12,
          }}
        />
      ))}
    </View>
  );
};

// a fullscreen page's buttons sit 28 from the edge, 4 further out than its content
const ScreenHeader = ({ frame }: { frame: Frame }) => (
  <View
    style={{
      marginBottom: SCREEN_HEADER_GAP,
      marginHorizontal: SHEET_PADDING - SCREEN_PADDING,
    }}
  >
    <HeaderRow
      left={<Dot size={HEADER_BUTTON} tone="soft" />}
      right={frame.info ? <Dot size={HEADER_BUTTON} tone="soft" /> : undefined}
    >
      {frame.page ? <PageMarks {...frame.page} /> : null}
    </HeaderRow>
  </View>
);

const SheetHeader = ({ frame, title }: { frame: Frame; title: number }) => {
  const colors = useSkeletonColors();
  const button = <Dot size={HEADER_BUTTON} tone="soft" />;

  return (
    <View style={{ gap: SHEET_HEADER_GAP }}>
      <HeaderRow
        start={!frame.back}
        left={button}
        right={frame.back && !frame.info ? undefined : button}
      >
        <Bar width={title} size="title" />
      </HeaderRow>
      <View style={{ backgroundColor: colors.soft, height: 1, opacity: 0.6 }} />
    </View>
  );
};

// one step laid out like the tray it stands for, it reports the height it came to and where its tap lands
export const StepFrame = ({
  frame,
  clock,
  number,
  onHeight,
  onTap,
}: {
  frame: Frame;
  clock: SharedValue<number>;
  number: number;
  onHeight: (height: number) => void;
  onTap: (point: Point) => void;
}) => {
  const frameRef = useRef<View>(null);
  const drawing = useMemo(
    () => ({ clock, frameRef, number, onTap }),
    [clock, number, onTap],
  );
  const { footer = false, keyboard = false, screen = false, title } = frame;
  const buttonBottom = screen ? SCREEN_BUTTON_BOTTOM : SHEET_BUTTON_BOTTOM;
  const limit = maxSheetHeight(keyboard);

  return (
    <DrawingContext.Provider value={drawing}>
      <View
        ref={frameRef}
        collapsable={false}
        onLayout={(event) => onHeight(event.nativeEvent.layout.height)}
        style={{
          height: screen
            ? PHONE_HEIGHT - (keyboard ? KEYBOARD_HEIGHT : 0)
            : frame.scrolls
              ? limit
              : undefined,
          maxHeight: screen ? undefined : limit,
          overflow: "hidden",
          paddingBottom: frame.scrolls
            ? 0
            : footer
              ? FOOTER_GAP + BUTTON_HEIGHT + buttonBottom
              : SECTION_BOTTOM,
          paddingHorizontal: screen ? SCREEN_PADDING : SHEET_PADDING,
          paddingTop: screen || title !== undefined ? HEADER_TOP : 0,
          width: PHONE_WIDTH - (screen ? 0 : SHEET_MARGIN * 2),
        }}
      >
        {screen ? (
          <ScreenHeader frame={frame} />
        ) : title !== undefined ? (
          <SheetHeader frame={frame} title={title} />
        ) : null}
        <View
          style={{
            flex: screen || frame.scrolls ? 1 : undefined,
            gap: ITEM_GAP,
            paddingTop: screen || title !== undefined ? SECTION_TOP : 0,
          }}
        >
          {frame.body}
        </View>
      </View>
    </DrawingContext.Provider>
  );
};
