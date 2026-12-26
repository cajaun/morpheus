import { NotificationShape } from "@/features/how-it-works/parcel/skeleton";
import { Heading, Lines, type SkeletonStep, Stack } from "@/shared/skeleton";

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
        <Lines widths={[315, 274, 51]} />
      </>
    ),
  },
];
