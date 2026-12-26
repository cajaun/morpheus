import {
  FlagBadgeShape,
  PlaceShape,
} from "@/features/how-it-works/parcel/skeleton";
import {
  Choice,
  Heading,
  Lines,
  ScreenTitle,
  type SkeletonStep,
  Stack,
  ValueRows,
} from "@/shared/skeleton";

// what the drawing on the page plays, step by step
export const STEPS: readonly SkeletonStep[] = [
  {
    title: 97,
    footer: true,
    body: (
      <>
        <FlagBadgeShape />
        <Heading width={163} />
        <Lines widths={[254, 284, 240]} />
      </>
    ),
  },
  {
    screen: true,
    keyboard: true,
    footer: true,
    info: true,
    page: { index: 0, count: 2 },
    body: (
      <>
        <ScreenTitle title={[186]} detail={[291, 78]} />
        <Lines widths={[133]} />
      </>
    ),
  },
  {
    screen: true,
    footer: true,
    info: true,
    page: { index: 1, count: 2 },
    body: (
      <>
        <ScreenTitle title={[185]} detail={[285, 51]} />
        <Stack gap={10}>
          <Choice title={105} detail={108} selected />
          <Choice title={61} detail={111} selected={false} />
          <Choice title={39} detail={119} selected={false} />
        </Stack>
      </>
    ),
  },
  {
    title: 124,
    footer: true,
    body: (
      <>
        <PlaceShape title={88} detail={174} />
        <ValueRows
          rows={[
            [42, 117],
            [48, 105],
            [76, 24],
          ]}
        />
      </>
    ),
  },
];
