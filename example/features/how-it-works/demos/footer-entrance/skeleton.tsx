import {
  CountryOptionsShape,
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

export const STEPS: readonly SkeletonStep[] = [
  {
    title: 117,
    body: <CountryOptionsShape names={[64, 134, 46]} detail={123} />,
  },
  {
    title: 106,
    back: true,
    body: (
      <Stack gap={10}>
        <Tap>
          <Choice lead={40} leadWidth={40} title={63} detail={144} />
        </Tap>
        <Choice lead={40} leadWidth={40} title={74} detail={144} />
        <Choice lead={40} leadWidth={40} title={60} detail={144} />
        <Choice lead={40} leadWidth={40} title={64} detail={144} />
        <Choice lead={40} leadWidth={40} title={88} detail={144} />
      </Stack>
    ),
  },
  {
    title: 92,
    back: true,
    footer: true,
    body: (
      <>
        <FlagBadgeShape />
        <Heading width={186} />
        <Lines widths={[286, 300, 165]} />
      </>
    ),
  },
  {
    title: 145,
    back: true,
    footer: true,
    body: (
      <>
        <RouteShape from={74} to={63} />
        <Heading width={175} />
        <Lines widths={[280, 55]} />
        <ValueRows
          rows={[
            [91, 75],
            [40, 34],
          ]}
        />
      </>
    ),
  },
];
