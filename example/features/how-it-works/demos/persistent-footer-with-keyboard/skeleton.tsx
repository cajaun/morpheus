import { RouteShape } from "@/features/how-it-works/parcel/skeleton";
import {
  Choice,
  Field,
  Lines,
  type SkeletonStep,
  Stack,
  ValueRows,
} from "@/shared/skeleton";

// what the drawing on the page plays, step by step
export const STEPS: readonly SkeletonStep[] = [
  {
    title: 140,
    footer: true,
    body: (
      <Stack gap={10}>
        <Choice title={69} detail={193} selected={false} />
        <Choice title={37} detail={95} selected />
        <Choice title={85} detail={205} selected={false} />
      </Stack>
    ),
  },
  {
    title: 127,
    back: true,
    footer: true,
    body: (
      <Stack gap={10}>
        <Choice title={89} detail={188} selected />
        <Choice title={79} detail={203} selected={false} />
      </Stack>
    ),
  },
  {
    title: 161,
    back: true,
    keyboard: true,
    footer: true,
    body: (
      <>
        <Field width={96} />
        <Lines widths={[306, 143]} size="small" />
      </>
    ),
  },
  {
    title: 88,
    back: true,
    footer: true,
    body: (
      <>
        <RouteShape from={88} to={76} />
        <ValueRows
          rows={[
            [24, 109],
            [61, 37],
            [62, 89],
          ]}
        />
      </>
    ),
  },
  {
    title: 185,
    back: true,
    keyboard: true,
    footer: true,
    body: (
      <>
        <Field width={190} />
        <Lines widths={[308, 144]} size="small" />
      </>
    ),
  },
];
