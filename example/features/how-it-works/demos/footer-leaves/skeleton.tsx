import {
  FlagBadgeShape,
  RouteShape,
} from "@/features/how-it-works/parcel/skeleton";
import {
  Choice,
  Heading,
  Lines,
  type SkeletonStep,
  Stack,
  Tap,
  ValueRows,
} from "@/shared/skeleton";

// what the drawing on the page plays, step by step
export const STEPS: readonly SkeletonStep[] = [
  {
    title: 104,
    footer: true,
    body: (
      <>
        <FlagBadgeShape />
        <Heading width={275} />
        <Lines widths={[267, 262, 279, 202]} />
      </>
    ),
  },
  {
    title: 140,
    back: true,
    footer: true,
    body: (
      <>
        <RouteShape from={76} to={88} />
        <Lines widths={[285, 153]} />
        <ValueRows
          rows={[
            [49, 109],
            [61, 121],
            [68, 43],
            [59, 147],
          ]}
        />
      </>
    ),
  },
  {
    title: 114,
    back: true,
    body: (
      <Stack gap={10}>
        <Tap>
          <Choice title={131} detail={191} />
        </Tap>
        <Choice title={122} detail={210} />
      </Stack>
    ),
  },
];
