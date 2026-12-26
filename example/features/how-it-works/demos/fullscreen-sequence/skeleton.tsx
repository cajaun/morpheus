import {
  FlagBadgeShape,
  RouteShape,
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
    title: 128,
    footer: true,
    body: (
      <>
        <RouteShape from={74} to={63} />
        <Heading width={203} />
        <Lines widths={[317, 298, 125]} />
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
        <ScreenTitle title={[210]} detail={[324]} />
        <Stack gap={10}>
          <Choice
            lead={40}
            leadWidth={40}
            title={93}
            detail={172}
            selected={false}
          />
          <Choice lead={40} leadWidth={40} title={95} detail={179} selected />
          <Choice
            lead={40}
            leadWidth={40}
            title={109}
            detail={201}
            selected={false}
          />
          <Choice
            lead={40}
            leadWidth={40}
            title={112}
            detail={171}
            selected={false}
          />
        </Stack>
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
        <ScreenTitle title={[169]} detail={[274, 153]} />
        <RouteShape from={74} to={63} />
        <ValueRows
          rows={[
            [49, 95],
            [74, 33],
            [95, 24],
            [40, 32],
          ]}
        />
      </>
    ),
  },
  {
    title: 154,
    footer: true,
    body: (
      <>
        <FlagBadgeShape />
        <Heading width={250} />
        <Lines widths={[315, 318, 208]} />
      </>
    ),
  },
];
