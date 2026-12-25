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
    title: 173,
    body: (
      <>
        <RouteShape from={88} to={66} />
        <Heading width={240} />
        <Lines widths={[245, 275, 283]} />
        <Stack gap={10}>
          <Tap>
            <Choice title={170} />
          </Tap>
          <Choice title={145} />
        </Stack>
      </>
    ),
  },
  {
    title: 212,
    back: true,
    keyboard: true,
    footer: true,
    body: (
      <>
        <Field width={125} />
        <Lines widths={[295, 37]} size="small" />
      </>
    ),
  },
];
