import { RouteShape } from "@/features/how-it-works/parcel/skeleton";
import {
  Choice,
  Field,
  Heading,
  Lines,
  ScreenTitle,
  type SkeletonStep,
  Stack,
} from "@/shared/skeleton";

export const STEPS: readonly SkeletonStep[] = [
  {
    title: 148,
    footer: true,
    body: (
      <>
        <RouteShape from={74} to={56} />
        <Heading width={237} />
        <Lines widths={[295, 307, 36]} />
      </>
    ),
  },
  {
    screen: true,
    keyboard: true,
    footer: true,
    info: true,
    page: { index: 0, count: 3 },
    body: (
      <>
        <ScreenTitle title={[216]} detail={[299, 180]} />
        <Lines widths={[231]} />
      </>
    ),
  },
  {
    screen: true,
    footer: true,
    info: true,
    page: { index: 1, count: 3 },
    body: (
      <>
        <ScreenTitle title={[174]} detail={[311, 33]} />
        <Stack gap={10}>
          <Choice title={47} detail={183} selected />
          <Choice title={129} detail={185} selected={false} />
          <Choice title={131} detail={161} selected={false} />
        </Stack>
      </>
    ),
  },
  {
    screen: true,
    keyboard: true,
    footer: true,
    info: true,
    page: { index: 2, count: 3 },
    body: (
      <>
        <ScreenTitle title={[250]} detail={[314, 114]} />
        <Lines widths={[144]} />
      </>
    ),
  },
  {
    title: 146,
    back: true,
    keyboard: true,
    footer: true,
    body: (
      <>
        <Field width={82} lead={26} />
        <Lines widths={[310, 57]} size="small" />
      </>
    ),
  },
];
