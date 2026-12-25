import { FlagStackShape } from "@/features/how-it-works/parcel/skeleton";
import {
  Bullet,
  Choice,
  Heading,
  Lines,
  type SkeletonStep,
  Stack,
} from "@/shared/skeleton";

// what the drawing on the page plays, step by step
export const STEPS: readonly SkeletonStep[] = [
  {
    title: 167,
    footer: true,
    body: (
      <>
        <FlagStackShape count={5} />
        <Heading width={269} />
        <Lines widths={[297, 273, 313, 138]} />
      </>
    ),
  },
  {
    title: 140,
    back: true,
    footer: true,
    split: true,
    body: (
      <Stack gap={10}>
        <Choice title={112} detail={154} selected={false} />
        <Choice title={96} detail={156} selected />
        <Choice title={122} detail={141} selected={false} />
        <Choice title={103} detail={149} selected={false} />
        <Choice title={85} detail={94} selected={false} />
      </Stack>
    ),
  },
  {
    title: 124,
    back: true,
    footer: true,
    body: (
      <>
        <Heading width={199} />
        <Lines widths={[255, 288, 56]} />
        <Bullet width={96} />
        <Bullet width={250} />
        <Bullet width={240} />
      </>
    ),
  },
];
