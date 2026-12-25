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
    title: 137,
    footer: true,
    body: (
      <>
        <RouteShape from={88} to={76} />
        <Heading width={165} />
        <Lines widths={[298, 291, 264]} />
        <Bullet width={246} />
        <Bullet width={192} />
      </>
    ),
  },
  {
    screen: true,
    footer: true,
    body: (
      <>
        <ScreenTitle title={[241]} detail={[289, 195]} />
        <TimelineShape
          moments={[
            [52, 179],
            [56, 228],
            [57, 178],
          ]}
        />
        <View>
          <ValueRows
            rows={[
              [62, 105],
              [49, 39],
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
      title: 175,
      body: (
        <Stack gap={10}>
          <Choice title={89} detail={102} selected />
          <Tap>
            <Choice title={79} detail={98} selected={false} />
          </Tap>
        </Stack>
      ),
    },
  },
  { holds: true, screen: true, footer: true, body: null },
];
