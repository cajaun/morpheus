import {
  CountryRows,
  FlagStackShape,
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
    title: 77,
    body: (
      <>
        <FlagStackShape count={5} />
        <Heading width={257} />
        <Lines widths={[280, 262, 276]} />
        <Stack gap={10}>
          <Choice title={137} detail={210} />
          <Tap>
            <Choice title={177} detail={121} />
          </Tap>
        </Stack>
      </>
    ),
  },
  {
    title: 120,
    back: true,
    footer: true,
    scrolls: true,
    body: (
      <ScrollArea>
        <CountryRows detailed selected={6} />
      </ScrollArea>
    ),
  },
];
