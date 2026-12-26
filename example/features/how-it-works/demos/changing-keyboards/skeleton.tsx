import {
  PlaceShape,
  RouteShape,
} from "@/features/how-it-works/parcel/skeleton";
import {
  Field,
  Heading,
  Lines,
  type SkeletonStep,
  ValueRows,
} from "@/shared/skeleton";

// what the drawing on the page plays, step by step
export const STEPS: readonly SkeletonStep[] = [
  {
    title: 115,
    footer: true,
    body: (
      <>
        <RouteShape from={74} to={78} />
        <Heading width={211} />
        <Lines widths={[277, 238, 80]} />
      </>
    ),
  },
  {
    title: 104,
    back: true,
    keyboard: true,
    footer: true,
    body: <Field width={270} height={136} lead={26} />,
  },
  {
    title: 108,
    back: true,
    keyboard: true,
    footer: true,
    body: (
      <>
        <Field width={42} lead={26} />
        <Lines widths={[289]} size="small" />
      </>
    ),
  },
  {
    title: 178,
    back: true,
    keyboard: true,
    footer: true,
    body: (
      <>
        <Field width={153} lead={26} />
        <Lines widths={[316, 128]} size="small" />
      </>
    ),
  },
  {
    title: 65,
    back: true,
    footer: true,
    body: (
      <>
        <PlaceShape title={72} detail={169} />
        <ValueRows
          rows={[
            [84, 44],
            [85, 44],
            [69, 66],
          ]}
        />
      </>
    ),
  },
];
