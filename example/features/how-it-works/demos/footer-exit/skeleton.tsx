import {
  FlagBadgeShape,
  PlaceShape,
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
    title: 84,
    footer: true,
    body: (
      <>
        <FlagBadgeShape />
        <Heading width={226} />
        <Lines widths={[294, 293, 234]} />
      </>
    ),
  },
  {
    title: 114,
    back: true,
    footer: true,
    body: (
      <>
        <RouteShape from={62} to={72} />
        <Lines widths={[302, 47]} />
        <ValueRows
          rows={[
            [41, 90],
            [51, 100],
            [56, 36],
            [49, 122],
          ]}
        />
      </>
    ),
  },
  {
    title: 93,
    back: true,
    body: (
      <>
        <PlaceShape title={121} detail={218} />
        <Stack gap={10}>
          <Tap>
            <Choice title={108} detail={161} />
          </Tap>
          <Choice title={100} detail={172} />
        </Stack>
      </>
    ),
  },
];
