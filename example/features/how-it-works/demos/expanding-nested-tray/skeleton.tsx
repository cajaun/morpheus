import { View } from "react-native";
import {
  FlagBadgeShape,
  PlaceShape,
  RouteShape,
} from "@/features/how-it-works/parcel/skeleton";
import {
  Bar,
  Card,
  Divider,
  Dot,
  Heading,
  Inline,
  Lines,
  ScreenTitle,
  type SkeletonStep,
  Stack,
  ValueRows,
} from "@/shared/skeleton";

const TaskShape = ({ width }: { width: number }) => (
  <Inline gap={14} style={{ height: 68, paddingHorizontal: 18 }}>
    <View style={{ width: 30 }}>
      <Dot size={24} />
    </View>
    <Bar width={width} />
  </Inline>
);

// what the drawing on the page plays, step by step
export const STEPS: readonly SkeletonStep[] = [
  {
    title: 146,
    footer: true,
    body: (
      <>
        <RouteShape from={72} to={62} />
        <Heading width={216} />
        <Lines widths={[297, 295, 173]} />
      </>
    ),
  },
  {
    screen: true,
    footer: true,
    info: true,
    page: { index: 0, count: 2 },
    body: (
      <>
        <ScreenTitle title={[145]} detail={[282, 73]} />
        <PlaceShape title={92} detail={193} />
        <ValueRows
          rows={[
            [59, 150],
            [51, 146],
            [40, 34],
          ]}
        />
        <Lines widths={[291]} size="small" />
      </>
    ),
  },
  {
    holds: true,
    screen: true,
    footer: true,
    body: null,
    over: {
      open: "expand",
      footer: true,
      body: (
        <Stack gap={16} style={{ paddingTop: 28 }}>
          <Inline
            style={{
              alignItems: "flex-start",
              justifyContent: "space-between",
              paddingBottom: 4,
            }}
          >
            <FlagBadgeShape />
            <Dot size={40} tone="soft" />
          </Inline>
          <Heading width={128} />
          <Lines widths={[309, 288, 300, 118]} />
          <Lines widths={[287, 301]} />
        </Stack>
      ),
    },
  },
  {
    screen: true,
    footer: true,
    info: true,
    page: { index: 1, count: 2 },
    body: (
      <>
        <ScreenTitle title={[141]} detail={[244, 284, 248]} />
        <Card>
          <TaskShape width={190} />
          <Divider inset={18} />
          <TaskShape width={205} />
          <Divider inset={18} />
          <TaskShape width={165} />
        </Card>
      </>
    ),
  },
  {
    title: 87,
    footer: true,
    body: (
      <>
        <RouteShape from={74} to={63} />
        <Heading width={172} />
        <Lines widths={[281, 296, 104]} />
        <ValueRows
          rows={[
            [67, 124],
            [59, 75],
          ]}
        />
      </>
    ),
  },
];
