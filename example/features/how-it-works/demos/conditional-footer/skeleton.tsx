import {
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
    title: 124,
    footer: true,
    body: (
      <>
        <RouteShape from={74} to={49} />
        <Heading width={208} />
        <Lines widths={[312, 299, 306]} />
      </>
    ),
  },
  {
    title: 64,
    back: true,
    footer: true,
    body: (
      <>
        <PlaceShape title={108} detail={126} />
        <Stack gap={10}>
          <Choice title={82} detail={143} selected />
          <Choice title={80} detail={192} selected={false} />
          <Choice title={56} detail={161} selected={false} />
          <Choice title={79} detail={167} selected={false} />
        </Stack>
      </>
    ),
  },
  {
    title: 138,
    back: true,
    body: (
      <Stack gap={10}>
        <Tap>
          <Choice lead={40} leadWidth={40} title={116} detail={222} />
        </Tap>
        <Choice lead={40} leadWidth={40} title={114} detail={120} />
      </Stack>
    ),
  },
  {
    title: 74,
    back: true,
    footer: true,
    body: (
      <>
        <RouteShape from={74} to={49} />
        <Heading width={193} />
        <Lines widths={[303, 60]} />
        <ValueRows
          rows={[
            [52, 82],
            [78, 116],
            [74, 36],
            [40, 35],
          ]}
        />
      </>
    ),
  },
];
