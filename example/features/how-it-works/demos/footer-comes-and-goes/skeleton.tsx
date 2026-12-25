import { RouteShape } from "@/features/how-it-works/parcel/skeleton";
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
    title: 150,
    footer: true,
    body: (
      <>
        <RouteShape from={88} to={60} />
        <Heading width={244} />
        <Lines widths={[295, 304, 264, 275]} />
      </>
    ),
  },
  {
    title: 78,
    back: true,
    footer: true,
    body: (
      <Stack gap={10}>
        <Choice title={99} detail={164} selected />
        <Choice title={95} detail={200} selected={false} />
        <Choice title={67} detail={191} selected={false} />
        <Choice title={93} detail={199} selected={false} />
      </Stack>
    ),
  },
  {
    title: 124,
    back: true,
    body: (
      <Stack gap={10}>
        <Tap>
          <Choice title={82} detail={156} />
        </Tap>
        <Choice title={79} detail={156} />
      </Stack>
    ),
  },
  {
    title: 88,
    back: true,
    footer: true,
    body: (
      <>
        <Heading width={227} />
        <Lines widths={[278, 174]} />
        <ValueRows
          rows={[
            [61, 99],
            [98, 82],
            [86, 39],
            [49, 40],
          ]}
        />
      </>
    ),
  },
];
