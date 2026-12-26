import { View } from "react-native";
import {
  FlagBadgeShape,
  RouteShape,
} from "@/features/how-it-works/parcel/skeleton";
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
    title: 137,
    footer: true,
    body: (
      <>
        <RouteShape from={72} to={66} />
        <Heading width={203} />
        <Lines widths={[299, 286, 240]} />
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
        <ScreenTitle title={[130]} detail={[287, 162]} />
        <Inline gap={12}>
          <SpeedShape days={92} name={76} selected />
          <SpeedShape days={90} name={66} />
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
      title: 100,
      footer: true,
      body: (
        <>
          <FlagBadgeShape />
          <Heading width={146} />
          <Lines widths={[295, 315, 173]} />
          <ValueRows
            rows={[
              [164, 32],
              [155, 29],
              [110, 21],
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
        <ScreenTitle title={[159]} detail={[313, 101]} />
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
          <Lines widths={[196]} size="small" align="center" />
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
        <ScreenTitle title={[165]} detail={[313, 155]} />
        <SwitchesShape />
      </>
    ),
  },
  {
    title: 150,
    footer: true,
    body: (
      <>
        <RouteShape from={72} to={66} />
        <Heading width={203} />
        <Lines widths={[254, 306, 171]} />
        <ValueRows
          rows={[
            [51, 139],
            [56, 35],
            [41, 32],
          ]}
        />
      </>
    ),
  },
];
