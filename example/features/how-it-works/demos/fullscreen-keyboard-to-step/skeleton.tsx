import { RouteShape } from "@/features/how-it-works/parcel/skeleton";
import {
  Field,
  Heading,
  Lines,
  ScreenTitle,
  type SkeletonStep,
} from "@/shared/skeleton";

// what the drawing on the page plays, step by step
export const STEPS: readonly SkeletonStep[] = [
  {
    title: 182,
    footer: true,
    body: (
      <>
        <RouteShape from={88} to={66} />
        <Heading width={282} />
        <Lines widths={[263, 283, 243]} />
      </>
    ),
  },
  {
    screen: true,
    keyboard: true,
    footer: true,
    body: (
      <>
        <ScreenTitle title={[232]} detail={[322, 247]} />
        <Lines widths={[299]} />
      </>
    ),
  },
  {
    title: 179,
    back: true,
    keyboard: true,
    footer: true,
    body: (
      <>
        <Field width={98} />
        <Lines widths={[296, 275]} size="small" />
      </>
    ),
  },
];
