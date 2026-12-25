import { View } from "react-native";
import { RouteShape } from "@/features/how-it-works/parcel/skeleton";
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
    title: 177,
    footer: true,
    body: (
      <>
        <RouteShape from={88} to={76} />
        <Heading width={259} />
        <Lines widths={[265, 266, 294, 119]} />
      </>
    ),
  },
  {
    screen: true,
    footer: true,
    body: (
      <>
        <ScreenTitle title={[175]} detail={[311, 123]} />
        <ValueRows
          rows={[
            [24, 109],
            [81, 185],
            [39, 163],
            [61, 175],
            [49, 39],
          ]}
        />
        <Lines widths={[285, 57]} size="small" />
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
            <Dot size={52} />
            <Dot size={40} tone="soft" />
          </Inline>
          <Heading width={155} />
          <Lines widths={[290, 248, 252, 291, 57]} />
          <Lines widths={[309, 270, 201]} />
        </Stack>
      ),
    },
  },
  {
    screen: true,
    footer: true,
    body: (
      <>
        <ScreenTitle title={[180]} detail={[280, 315, 200]} />
        <Card>
          <TaskShape width={231} />
          <Divider inset={18} />
          <TaskShape width={250} />
          <Divider inset={18} />
          <TaskShape width={194} />
        </Card>
      </>
    ),
  },
];
