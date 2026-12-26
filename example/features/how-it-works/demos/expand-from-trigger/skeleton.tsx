import { NotificationShape } from "@/features/how-it-works/parcel/skeleton";
import { Heading, Lines, type SkeletonStep, Stack } from "@/shared/skeleton";

// what the drawing on the page plays, step by step
export const STEPS: readonly SkeletonStep[] = [
  {
    title: 169,
    footer: true,
    body: (
      <>
        <Stack gap={8} style={{ paddingBottom: 6 }}>
          <NotificationShape title={110} body={188} />
          <NotificationShape title={91} body={157} />
        </Stack>
        <Heading width={229} />
        <Lines widths={[284, 292, 278, 51]} />
      </>
    ),
  },
];
