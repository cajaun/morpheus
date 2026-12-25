import { CountryRows } from "@/features/how-it-works/parcel/skeleton";
import {
  Choice,
  Dot,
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
    title: 138,
    body: (
      <>
        <Dot size={72} />
        <Heading width={86} />
        <Lines widths={[297, 232, 100]} />
        <Stack gap={10}>
          <Tap>
            <Choice title={161} detail={121} />
          </Tap>
          <Choice title={132} detail={205} />
        </Stack>
      </>
    ),
  },
  {
    screen: true,
    scrolls: true,
    body: (
      <>
        <ScreenTitle title={[273]} detail={[301, 237]} />
        <ScrollArea>
          <CountryRows detailed selected={6} />
        </ScrollArea>
      </>
    ),
  },
  {
    title: 138,
    body: (
      <>
        <Dot size={72} />
        <Heading width={62} />
        <Lines widths={[297, 232, 100]} />
        <Stack gap={10}>
          <Choice title={161} detail={121} />
          <Tap>
            <Choice title={132} detail={205} />
          </Tap>
        </Stack>
      </>
    ),
  },
];
