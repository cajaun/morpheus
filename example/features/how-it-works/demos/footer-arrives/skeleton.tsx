import {
  Bullet,
  Choice,
  Heading,
  Lines,
  type SkeletonStep,
  Stack,
  Tap,
} from "@/shared/skeleton";

// what the drawing on the page plays, step by step
export const STEPS: readonly SkeletonStep[] = [
  {
    title: 218,
    body: (
      <Stack gap={10}>
        <Tap>
          <Choice lead={36} leadWidth={62} title={72} detail={96} />
        </Tap>
        <Choice lead={36} leadWidth={62} title={106} detail={147} />
      </Stack>
    ),
  },
  {
    title: 153,
    back: true,
    body: (
      <Stack gap={10}>
        <Tap>
          <Choice title={113} detail={128} />
        </Tap>
        <Choice title={107} detail={163} />
        <Choice title={163} detail={154} />
        <Choice title={134} detail={160} />
        <Choice title={109} detail={187} />
      </Stack>
    ),
  },
  {
    title: 142,
    back: true,
    footer: true,
    body: (
      <>
        <Heading width={301} />
        <Lines widths={[312, 247, 249, 176]} />
      </>
    ),
  },
  {
    title: 178,
    back: true,
    footer: true,
    body: (
      <>
        <Heading width={204} />
        <Lines widths={[313, 302, 270]} />
        <Bullet width={196} />
        <Bullet width={172} />
        <Bullet width={252} />
        <Bullet width={211} />
      </>
    ),
  },
];
