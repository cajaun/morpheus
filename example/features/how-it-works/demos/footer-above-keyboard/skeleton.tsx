import {
  CountryOptionsShape,
  RouteShape,
} from "@/features/how-it-works/parcel/skeleton";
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
    title: 108,
    footer: true,
    body: (
      <CountryOptionsShape names={[64, 134, 51]} detail={123} selected={0} />
    ),
  },
  {
    title: 107,
    back: true,
    footer: true,
    body: (
      <Stack gap={10}>
        <Choice lead={40} leadWidth={40} title={76} detail={84} selected />
        <Choice
          lead={40}
          leadWidth={40}
          title={66}
          detail={81}
          selected={false}
        />
      </Stack>
    ),
  },
  {
    title: 132,
    back: true,
    keyboard: true,
    footer: true,
    body: (
      <>
        <Field width={88} lead={26} />
        <Lines widths={[274, 177]} size="small" />
      </>
    ),
  },
  {
    title: 74,
    back: true,
    footer: true,
    body: (
      <>
        <RouteShape from={74} to={63} />
        <ValueRows
          rows={[
            [19, 92],
            [91, 75],
            [40, 34],
          ]}
        />
      </>
    ),
  },
  {
    title: 151,
    back: true,
    keyboard: true,
    footer: true,
    body: (
      <>
        <Field width={172} lead={26} />
        <Lines widths={[316, 66]} size="small" />
      </>
    ),
  },
];
