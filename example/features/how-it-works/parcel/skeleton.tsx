import { View } from "react-native";
import {
  Bar,
  Card,
  Choice,
  Dot,
  Inline,
  Lines,
  ListLine,
  Stack,
  Tap,
  useSkeletonColors,
} from "@/shared/skeleton";

// the drawings of the parcel pieces, each as tall as the piece itself

export const RouteShape = ({
  from,
  to,
}: {
  // the widths of the two city names
  from: number;
  to: number;
}) => {
  const colors = useSkeletonColors();
  const line = { backgroundColor: colors.soft, flex: 1, height: 4 };

  return (
    <View style={{ gap: 10, paddingBottom: 6 }}>
      <Inline gap={12}>
        <Dot size={60} />
        <View style={line} />
        <Dot size={24} />
        <View style={line} />
        <Dot size={60} />
      </Inline>
      <Inline style={{ justifyContent: "space-between" }}>
        <Bar width={from} />
        <Bar width={to} />
      </Inline>
    </View>
  );
};

export const FlagStackShape = ({
  count,
  size = 64,
}: {
  count: number;
  size?: number;
}) => {
  const colors = useSkeletonColors();
  const gap = Math.max(2, Math.round(size / 18));

  return (
    <View style={{ flexDirection: "row", marginLeft: -gap }}>
      {Array.from({ length: count }, (_, index) => (
        <View
          key={index}
          style={{
            backgroundColor: colors.sheet,
            borderRadius: size,
            marginLeft: index === 0 ? 0 : -size * 0.3,
            padding: gap,
          }}
        >
          <Dot size={size} tone={index % 2 === 0 ? "strong" : "soft"} />
        </View>
      ))}
    </View>
  );
};

export const FlagBadgeShape = () => {
  const colors = useSkeletonColors();

  return (
    <View style={{ height: 72, width: 72 }}>
      <Dot size={72} />
      <View
        style={{
          backgroundColor: colors.accent,
          borderColor: colors.sheet,
          borderRadius: 17,
          borderWidth: 3,
          bottom: -4,
          height: 33,
          position: "absolute",
          right: -8,
          width: 33,
        }}
      />
    </View>
  );
};

export const NotificationShape = ({
  title,
  body,
}: {
  title: number;
  body: number;
}) => (
  <Card
    style={{
      alignItems: "center",
      flexDirection: "row",
      gap: 12,
      paddingHorizontal: 14,
      paddingVertical: 12,
    }}
  >
    <Dot size={42} tone="soft" />
    <View style={{ flex: 1 }}>
      <Inline style={{ justifyContent: "space-between" }}>
        <Bar width={title} size="small" />
        <Bar width={26} size="small" tone="soft" />
      </Inline>
      <Bar width={body} size="small" tone="soft" />
    </View>
  </Card>
);

export const TimelineShape = ({
  moments,
}: {
  moments: readonly (readonly [title: number, detail: number])[];
}) => {
  const colors = useSkeletonColors();

  return (
    <View style={{ paddingBottom: 8 }}>
      {moments.map(([title, detail], index) => (
        <View key={index} style={{ flexDirection: "row", gap: 16 }}>
          <View style={{ alignItems: "center" }}>
            <Dot size={46} />
            {index < moments.length - 1 ? (
              <View
                style={{ backgroundColor: colors.soft, height: 30, width: 4 }}
              />
            ) : null}
          </View>
          <View>
            <Bar width={title} />
            <Lines widths={[detail]} size="small" />
          </View>
        </View>
      ))}
    </View>
  );
};

export const PlaceShape = ({
  title,
  detail,
  value,
}: {
  title: number;
  detail: number;
  value?: number;
}) => (
  <Inline gap={14}>
    <Dot size={40} />
    <View style={{ flex: 1 }}>
      <Bar width={title} />
      <Bar width={detail} size="small" tone="soft" />
    </View>
    {value ? <Bar width={value} /> : null}
  </Inline>
);

export const FlagNoteShape = ({ width }: { width: number }) => (
  <Inline gap={10}>
    <Dot size={22} />
    <Bar width={width} size="small" tone="soft" />
  </Inline>
);

// a few countries with their prices, one of them picked or the first one tapped
export const CountryOptionsShape = ({
  names,
  detail,
  selected,
}: {
  names: readonly number[];
  detail: number;
  selected?: number;
}) => (
  <Stack gap={10}>
    {names.map((name, index) => {
      const option = (
        <Choice
          key={index}
          lead={40}
          leadWidth={40}
          title={name}
          detail={detail}
          selected={selected === undefined ? undefined : index === selected}
        />
      );

      return selected === undefined && index === 0 ? (
        <Tap key={index}>{option}</Tap>
      ) : (
        option
      );
    })}
  </Stack>
);

// the names in the country list
const COUNTRY_NAMES = [
  81, 73, 77, 80, 67, 46, 64, 43, 79, 75, 48, 57, 76, 54, 40, 57, 35, 70, 51,
  52,
];

export const CountryRows = ({
  selected,
  detail,
}: {
  selected: number;
  // the width of the line under each name
  detail?: number;
}) => (
  <>
    {COUNTRY_NAMES.map((name, index) => (
      <ListLine
        key={index}
        title={name}
        detail={detail}
        selected={index === selected}
      />
    ))}
  </>
);
