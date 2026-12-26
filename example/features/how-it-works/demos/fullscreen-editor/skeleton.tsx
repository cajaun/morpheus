import { FlagBadgeShape } from "@/features/how-it-works/parcel/skeleton";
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
    title: 91,
    footer: true,
    body: (
      <>
        <FlagBadgeShape />
        <Heading width={222} />
        <Lines widths={[306, 306, 130]} />
      </>
    ),
  },
  {
    screen: true,
    keyboard: true,
    footer: true,
    info: true,
    page: { index: 0, count: 3 },
    body: (
      <>
        <ScreenTitle title={[198]} detail={[285, 105]} />
        <Lines widths={[305, 62]} />
      </>
    ),
  },
  {
    screen: true,
    footer: true,
    info: true,
    page: { index: 1, count: 3 },
    body: (
      <>
        <ScreenTitle title={[140]} detail={[306, 89]} />
        <Stack gap={10}>
          <Choice title={40} detail={145} selected />
          <Choice title={46} detail={123} selected={false} />
          <Choice title={49} detail={147} selected={false} />
        </Stack>
      </>
    ),
  },
  {
    screen: true,
    keyboard: true,
    footer: true,
    info: true,
    page: { index: 2, count: 3 },
    body: (
      <>
        <ScreenTitle title={[81]} detail={[324]} />
        <Lines widths={[109]} />
      </>
    ),
  },
  {
    title: 100,
    footer: true,
    body: (
      <>
        <FlagBadgeShape />
        <Heading width={201} />
        <Lines widths={[293, 59]} />
        <ValueRows
          rows={[
            [40, 40],
            [58, 98],
          ]}
        />
      </>
    ),
  },
];
