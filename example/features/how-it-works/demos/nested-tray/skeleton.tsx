import { View } from "react-native";
import {
  RouteShape,
  TimelineShape,
} from "@/features/how-it-works/parcel/skeleton";
import {
  Bullet,
  Choice,
  Heading,
  Lines,
  ScreenTitle,
  type SkeletonStep,
  Stack,
  Tap,
  ValueRows,
} from "@/shared/skeleton";

// what the drawing on the page plays, step by step
export const STEPS: readonly SkeletonStep[] = [
  {
    title: 116,
    footer: true,
    body: (
      <>
        <RouteShape from={72} to={66} />
        <Heading width={140} />
        <Lines widths={[315, 293, 79]} />
        <Bullet width={205} />
        <Bullet width={161} />
      </>
    ),
  },
  {
    screen: true,
    footer: true,
    body: (
      <>
        <ScreenTitle title={[197]} detail={[310, 84]} />
        <TimelineShape
          moments={[
            [43, 149],
            [46, 189],
            [47, 148],
          ]}
        />
        <View>
          <ValueRows
            rows={[
              [51, 87],
              [41, 32],
            ]}
          />
          <View style={{ left: 0, position: "absolute", right: 0, top: 0 }}>
            <Tap>
              <View style={{ height: 58 }} />
            </Tap>
          </View>
        </View>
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
      title: 144,
      body: (
        <Stack gap={10}>
          <Choice lead={40} leadWidth={40} title={72} detail={86} selected />
          <Tap>
            <Choice
              lead={40}
              leadWidth={40}
              title={68}
              detail={82}
              selected={false}
            />
          </Tap>
        </Stack>
      ),
    },
  },
  { holds: true, screen: true, footer: true, body: null },
  {
    title: 145,
    footer: true,
    body: (
      <>
        <RouteShape from={74} to={63} />
        <Heading width={145} />
        <Lines widths={[254, 286, 235]} />
        <ValueRows
          rows={[
            [53, 66],
            [40, 32],
          ]}
        />
      </>
    ),
  },
];
