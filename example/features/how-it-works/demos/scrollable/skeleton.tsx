import { CountryRows } from "@/features/how-it-works/parcel/skeleton";
import { ScrollArea, type SkeletonStep } from "@/shared/skeleton";

// what the drawing on the page plays, step by step
export const STEPS: readonly SkeletonStep[] = [
  {
    title: 218,
    scrolls: true,
    body: (
      <ScrollArea>
        <CountryRows selected={6} />
      </ScrollArea>
    ),
  },
];
