import { View } from "react-native";
import {
  CountryOptionsShape,
  FlagBadgeShape,
  FlagNoteShape,
  RouteShape,
} from "@/features/how-it-works/parcel/skeleton";
import {
  Bar,
  Dot,
  Field,
  Heading,
  Lines,
  ScreenTitle,
  type SkeletonStep,
  useSkeletonColors,
  ValueRows,
} from "@/shared/skeleton";

const TILES = [
  [24, 46],
  [34, 67],
  [44, 47],
] as const;

const BoxShape = () => {
  const colors = useSkeletonColors();

  return (
    <>
      <View style={{ flexDirection: "row", gap: 12 }}>
        {TILES.map(([icon, label], index) => (
          <View
            key={label}
            style={{
              alignItems: "center",
              backgroundColor: index === 0 ? colors.card : undefined,
              borderColor: colors.card,
              borderRadius: 24,
              borderWidth: 2,
              flex: 1,
              gap: 10,
              height: 120,
              justifyContent: "center",
            }}
          >
            <View style={{ height: 48, justifyContent: "center" }}>
              <Dot size={icon} />
            </View>
            <Bar width={label} />
          </View>
        ))}
      </View>
      <ValueRows
        rows={[
          [48, 83],
          [42, 35],
        ]}
      />
      <FlagNoteShape width={193} />
    </>
  );
};

export const STEPS: readonly SkeletonStep[] = [
  {
    title: 114,
    footer: true,
    body: (
      <CountryOptionsShape names={[54, 64, 70]} detail={123} selected={0} />
    ),
  },
  {
    title: 104,
    back: true,
    info: true,
    tapsInfo: true,
    footer: true,
    body: <BoxShape />,
  },
  {
    title: 98,
    back: true,
    footer: true,
    body: (
      <>
        <FlagBadgeShape />
        <Heading width={242} />
        <Lines widths={[311, 148]} />
        <ValueRows
          rows={[
            [46, 136],
            [67, 139],
            [47, 139],
          ]}
        />
      </>
    ),
  },
  {
    title: 104,
    back: true,
    info: true,
    footer: true,
    body: <BoxShape />,
  },
  {
    title: 96,
    back: true,
    keyboard: true,
    footer: true,
    body: (
      <>
        <Field width={99} lead={26} />
        <Lines widths={[258]} size="small" />
      </>
    ),
  },
  {
    title: 84,
    back: true,
    keyboard: true,
    footer: true,
    body: (
      <>
        <Field width={170} height={136} lead={26} />
        <Lines widths={[300]} size="small" />
      </>
    ),
  },
  {
    screen: true,
    keyboard: true,
    footer: true,
    info: true,
    page: { index: 0, count: 2 },
    body: (
      <>
        <ScreenTitle title={[198]} detail={[319, 85]} />
        <Lines widths={[192]} />
      </>
    ),
  },
  {
    screen: true,
    footer: true,
    info: true,
    tapsInfo: true,
    page: { index: 1, count: 2 },
    body: (
      <>
        <ScreenTitle title={[233]} detail={[286]} />
        <RouteShape from={74} to={48} />
        <ValueRows
          rows={[
            [19, 103],
            [35, 81],
            [75, 44],
            [40, 35],
          ]}
        />
      </>
    ),
  },
  {
    holds: true,
    screen: true,
    footer: true,
    body: null,
    over: {
      open: "slide",
      title: 143,
      footer: true,
      body: (
        <>
          <FlagBadgeShape />
          <Heading width={171} />
          <Lines widths={[291, 163]} />
          <ValueRows
            rows={[
              [42, 81],
              [91, 73],
              [130, 46],
            ]}
          />
        </>
      ),
    },
  },
  { holds: true, screen: true, footer: true, body: null },
  {
    title: 176,
    back: true,
    keyboard: true,
    footer: true,
    body: (
      <>
        <Field width={100} lead={26} />
        <Lines widths={[278]} size="small" />
      </>
    ),
  },
  {
    title: 145,
    footer: true,
    body: (
      <>
        <FlagBadgeShape />
        <Heading width={175} />
        <Lines widths={[298, 307, 72]} />
        <ValueRows
          rows={[
            [51, 105],
            [91, 73],
            [40, 35],
          ]}
        />
      </>
    ),
  },
];
