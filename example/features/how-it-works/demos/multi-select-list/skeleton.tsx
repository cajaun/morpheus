import {
  CountryRows,
  FlagStackShape,
  PlaceShape,
} from "@/features/how-it-works/parcel/skeleton";
import {
  Choice,
  Heading,
  Lines,
  ScrollArea,
  type SkeletonStep,
  Stack,
  Tap,
} from "@/shared/skeleton";

// what the drawing on the page plays, step by step
export const STEPS: readonly SkeletonStep[] = [
  {
    title: 66,
    body: (
      <>
        <FlagStackShape count={5} />
        <Heading width={212} />
        <Lines widths={[290, 292, 80]} />
        <Stack gap={10}>
          <Choice title={116} detail={172} />
          <Tap>
            <Choice title={146} detail={97} />
          </Tap>
        </Stack>
      </>
    ),
  },
  {
    title: 97,
    back: true,
    footer: true,
    scrolls: true,
    body: (
      <ScrollArea>
        <CountryRows detail={124} selected={6} />
      </ScrollArea>
    ),
  },
  {
    title: 125,
    back: true,
    footer: true,
    body: (
      <Stack gap={20}>
        <PlaceShape title={64} detail={144} value={34} />
        <PlaceShape title={134} detail={144} value={33} />
      </Stack>
    ),
  },
];
