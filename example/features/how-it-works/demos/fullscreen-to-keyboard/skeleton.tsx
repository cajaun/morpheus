import { View } from "react-native";
import { RouteShape } from "@/features/how-it-works/parcel/skeleton";
import {
  Bar,
  Card,
  Chips,
  Divider,
  Dot,
  Field,
  Heading,
  Inline,
  Lines,
  ScreenTitle,
  type SkeletonStep,
  Tap,
  ValueRows,
} from "@/shared/skeleton";

// what the drawing on the page plays, step by step
export const STEPS: readonly SkeletonStep[] = [
  {
    title: 102,
    footer: true,
    body: (
      <>
        <RouteShape from={88} to={76} />
        <Heading width={314} />
        <Lines widths={[290, 277, 237]} />
      </>
    ),
  },
  {
    screen: true,
    footer: true,
    body: (
      <>
        <ScreenTitle title={[271, 130]} detail={[280, 257]} />
        <Card style={{ borderRadius: 28, gap: 18, padding: 24 }}>
          <Inline style={{ justifyContent: "space-between" }}>
            <View>
              <Bar width={137} size="title" />
              <Lines widths={[185, 136]} size="small" />
            </View>
            <Dot size={60} />
          </Inline>
          <Divider />
          <Tap>
            <Inline gap={10}>
              <Dot size={20} />
              <Bar width={102} />
            </Inline>
          </Tap>
        </Card>
        <ValueRows
          rows={[
            [61, 121],
            [70, 181],
          ]}
        />
      </>
    ),
  },
  {
    holds: true,
    screen: true,
    footer: true,
    body: null,
    over: {
      open: "slide",
      title: 125,
      footer: true,
      body: (
        <>
          <Lines widths={[272, 304, 262, 50]} />
          <Chips widths={[116, 77, 114, 116, 94, 144]} selected={0} />
        </>
      ),
    },
  },
  { holds: true, screen: true, footer: true, body: null },
  {
    title: 157,
    back: true,
    keyboard: true,
    footer: true,
    body: <Field width={270} height={136} />,
  },
];
