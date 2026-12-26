import { View } from "react-native";
import {
  FlagBadgeShape,
  FlagNoteShape,
  RouteShape,
} from "@/features/how-it-works/parcel/skeleton";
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
    title: 83,
    footer: true,
    body: (
      <>
        <FlagBadgeShape />
        <Heading width={245} />
        <Lines widths={[255, 299, 98]} />
        <View style={{ paddingTop: 6 }}>
          <DaysShape />
        </View>
      </>
    ),
  },
  {
    title: 178,
    back: true,
    footer: true,
    body: (
      <Stack gap={10}>
        <Segments count={2} selected={1} />
        <Segments count={2} />
        <Segments count={2} />
        <Segments count={2} />
        <FlagNoteShape width={289} />
      </Stack>
    ),
  },
  {
    screen: true,
    footer: true,
    body: (
      <>
        <ScreenTitle title={[170]} detail={[271, 169]} />
        <RouteShape from={74} to={48} />
        <DaysShape />
        <ValueRows
          rows={[
            [42, 183],
            [67, 119],
            [93, 119],
            [54, 35],
          ]}
        />
      </>
    ),
  },
  {
    title: 176,
    back: true,
    keyboard: true,
    footer: true,
    body: (
      <>
        <Field width={160} lead={26} />
        <Lines widths={[309, 66]} size="small" />
      </>
    ),
  },
];
