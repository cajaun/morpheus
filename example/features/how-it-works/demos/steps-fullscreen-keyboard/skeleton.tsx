import { View } from "react-native";
import { RouteShape } from "@/features/how-it-works/parcel/skeleton";
import {
  Field,
  Heading,
  Inline,
  Lines,
  ScreenTitle,
  Segments,
  type SkeletonStep,
  Stack,
  useSkeletonColors,
  ValueRows,
} from "@/shared/skeleton";

const DAYS_ON = [0, 2, 4];

const DaysShape = () => {
  const colors = useSkeletonColors();

  return (
    <Inline gap={6}>
      {Array.from({ length: 7 }, (_, day) => (
        <View
          key={day}
          style={{
            aspectRatio: 1,
            backgroundColor: DAYS_ON.includes(day)
              ? colors.accent
              : colors.soft,
            borderRadius: 40,
            flex: 1,
          }}
        />
      ))}
    </Inline>
  );
};

// what the drawing on the page plays, step by step
export const STEPS: readonly SkeletonStep[] = [
  {
    title: 124,
    footer: true,
    body: (
      <>
        <Heading width={302} />
        <Lines widths={[311, 307, 158]} />
        <View style={{ paddingTop: 6 }}>
          <DaysShape />
        </View>
      </>
    ),
  },
  {
    title: 215,
    back: true,
    footer: true,
    body: (
      <Stack gap={10}>
        <Segments count={2} selected={1} />
        <Segments count={2} />
        <Segments count={2} />
        <Segments count={2} />
      </Stack>
    ),
  },
  {
    screen: true,
    footer: true,
    body: (
      <>
        <ScreenTitle title={[239]} detail={[317, 220]} />
        <RouteShape from={88} to={94} />
        <DaysShape />
        <ValueRows
          rows={[
            [49, 219],
            [49, 85],
            [61, 121],
            [65, 39],
          ]}
        />
      </>
    ),
  },
  {
    title: 214,
    back: true,
    keyboard: true,
    footer: true,
    body: (
      <>
        <Field width={210} />
        <Lines widths={[276, 169]} size="small" />
      </>
    ),
  },
];
