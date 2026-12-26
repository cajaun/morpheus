import { RouteShape } from "@/features/how-it-works/parcel/skeleton";
import {
  Choice,
  Field,
  Heading,
  Lines,
  type SkeletonStep,
  Stack,
  Tap,
} from "@/shared/skeleton";

// what the drawing on the page plays, step by step
export const STEPS: readonly SkeletonStep[] = [
  {
    title: 140,
    body: (
      <>
        <RouteShape from={72} to={54} />
        <Heading width={195} />
        <Lines widths={[300, 243, 102]} />
        <Stack gap={10}>
          <Tap>
            <Choice title={140} />
          </Tap>
          <Choice title={119} />
        </Stack>
      </>
    ),
  },
  {
    title: 173,
    back: true,
    keyboard: true,
    footer: true,
    body: (
      <>
        <Field width={120} lead={26} />
        <Lines widths={[283, 37]} size="small" />
      </>
    ),
  },
];
