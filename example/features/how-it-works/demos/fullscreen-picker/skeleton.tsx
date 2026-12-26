import {
  CountryRows,
  FlagBadgeShape,
  FlagStackShape,
  TimelineShape,
} from "@/features/how-it-works/parcel/skeleton";
import {
  Choice,
  Heading,
  Lines,
  ScreenTitle,
  ScrollArea,
  type SkeletonStep,
  Stack,
  Tap,
} from "@/shared/skeleton";

// what the drawing on the page plays, step by step
export const STEPS: readonly SkeletonStep[] = [
  {
    title: 114,
    body: (
      <>
        <FlagStackShape count={5} />
        <Heading width={201} />
        <Lines widths={[274, 308]} />
        <Tap>
          <Choice title={149} detail={104} />
        </Tap>
      </>
    ),
  },
  {
    screen: true,
    info: true,
    page: { index: 0, count: 2 },
    scrolls: true,
    body: (
      <>
        <ScreenTitle title={[224]} detail={[287, 152]} />
        <ScrollArea>
          <CountryRows detail={124} selected={6} />
        </ScrollArea>
      </>
    ),
  },
  {
    screen: true,
    info: true,
    page: { index: 1, count: 2 },
    body: (
      <>
        <ScreenTitle title={[100]} detail={[311, 51]} />
        <TimelineShape
          moments={[
            [83, 167],
            [75, 179],
            [93, 128],
          ]}
        />
        <Stack gap={10}>
          <Tap>
            <Choice title={110} detail={174} />
          </Tap>
          <Choice title={136} detail={104} />
        </Stack>
      </>
    ),
  },
  {
    title: 114,
    body: (
      <>
        <FlagBadgeShape />
        <Heading width={176} />
        <Lines widths={[317]} />
        <Stack gap={10}>
          <Tap>
            <Choice title={92} detail={161} />
          </Tap>
          <Choice title={79} detail={131} />
        </Stack>
      </>
    ),
  },
];
