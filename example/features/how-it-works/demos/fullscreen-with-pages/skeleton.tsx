import { View } from "react-native";
import { RouteShape } from "@/features/how-it-works/parcel/skeleton";
import {
  Card,
  Heading,
  Inline,
  Lines,
  ScreenTitle,
  type SkeletonStep,
  ValueRows,
} from "@/shared/skeleton";
import { SliderShape, SpeedShape, SwitchesShape, WeightShape } from "./shapes";

// what the drawing on the page plays, step by step
export const STEPS: readonly SkeletonStep[] = [
  {
    title: 166,
    footer: true,
    body: (
      <>
        <RouteShape from={88} to={76} />
        <Heading width={245} />
        <Lines widths={[280, 272, 265, 208]} />
      </>
    ),
  },
  {
    screen: true,
    footer: true,
    info: true,
    tapsInfo: true,
    page: { index: 0, count: 3 },
    body: (
      <>
        <ScreenTitle title={[156]} detail={[307, 235]} />
        <Inline gap={12}>
          <SpeedShape days={92} name={89} selected />
          <SpeedShape days={90} name={79} />
        </Inline>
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
      title: 124,
      footer: true,
      body: (
        <>
          <Heading width={175} />
          <Lines widths={[276, 282, 270, 178]} />
          <ValueRows
            rows={[
              [197, 39],
              [187, 35],
              [133, 25],
            ]}
          />
        </>
      ),
    },
  },
  { holds: true, screen: true, footer: true, body: null },
  {
    screen: true,
    footer: true,
    info: true,
    page: { index: 1, count: 3 },
    body: (
      <>
        <ScreenTitle title={[185]} detail={[326, 157]} />
        <Card
          style={{
            alignItems: "center",
            height: 190,
            justifyContent: "center",
          }}
        >
          <View style={{ height: 74, justifyContent: "center" }}>
            <WeightShape />
          </View>
          <Lines widths={[232]} size="small" align="center" />
        </Card>
        <SliderShape />
      </>
    ),
  },
  {
    screen: true,
    footer: true,
    info: true,
    page: { index: 2, count: 3 },
    body: (
      <>
        <ScreenTitle title={[196]} detail={[255, 282]} />
        <SwitchesShape />
      </>
    ),
  },
  {
    title: 178,
    footer: true,
    body: (
      <>
        <RouteShape from={88} to={76} />
        <Heading width={245} />
        <Lines widths={[316, 273, 235, 77]} />
        <ValueRows
          rows={[
            [62, 167],
            [68, 42],
            [49, 39],
          ]}
        />
      </>
    ),
  },
];
