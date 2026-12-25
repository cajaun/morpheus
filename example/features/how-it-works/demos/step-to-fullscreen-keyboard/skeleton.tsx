import {
  Choice,
  Heading,
  Lines,
  ScreenTitle,
  type SkeletonStep,
} from "@/shared/skeleton";

// what the drawing on the page plays, step by step
export const STEPS: readonly SkeletonStep[] = [
  {
    title: 112,
    footer: true,
    body: (
      <>
        <Heading width={267} />
        <Lines widths={[306, 295, 318]} />
        <Choice title={141} detail={136} />
      </>
    ),
  },
  {
    screen: true,
    keyboard: true,
    footer: true,
    body: (
      <>
        <ScreenTitle title={[243]} detail={[317, 154]} />
        <Lines widths={[295, 98]} />
      </>
    ),
  },
];
