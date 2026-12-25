import { NotificationShape } from "@/features/how-it-works/parcel/skeleton";
import { Heading, Lines, type SkeletonStep, Stack } from "@/shared/skeleton";

// what the drawing on the page plays, step by step
export const STEPS: readonly SkeletonStep[] = [
  {
    title: 205,
    footer: true,
    body: (
      <>
        <Stack gap={8} style={{ paddingBottom: 6 }}>
          <NotificationShape title={135} body={215} />
          <NotificationShape title={150} body={210} />
        </Stack>
        <Heading width={280} />
        <Lines widths={[255, 300, 280, 285, 70]} />
      </>
    ),
  },
];
