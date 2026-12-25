import type { ReactNode } from "react";
import { View } from "react-native";
import {
  Bar,
  Card,
  Dot,
  Inline,
  Lines,
  Stack,
  StepButton,
  Tap,
  useSkeletonColors,
} from "@/shared/skeleton";

// the drawings of the pieces several demos share, each as tall as the piece itself

// a step's own button, the tap that leaves the step lands on it
export const OwnButton = ({ above = 0 }: { above?: number }) => (
  <View style={{ paddingBottom: 4, paddingTop: above }}>
    <Tap>
      <StepButton />
    </Tap>
  </View>
);

export const PictureCard = ({
  height,
  title,
}: {
  height: number;
  // a line at the bottom left
  title?: number;
}) => (
  <Card
    style={{
      alignItems: title ? "flex-start" : "center",
      borderRadius: title ? 28 : 24,
      height,
      justifyContent: title ? "space-between" : "center",
      padding: 24,
    }}
  >
    <Dot size={64} />
    {title ? <Bar width={title} size="title" /> : null}
  </Card>
);

export const ActionCard = ({
  title,
  detail,
}: {
  title: number;
  detail: readonly number[];
}) => (
  <Card
    style={{
      alignItems: "center",
      borderRadius: 24,
      flexDirection: "row",
      gap: 14,
      paddingHorizontal: 16,
      paddingVertical: 18,
    }}
  >
    <Dot size={40} />
    <View>
      <Bar width={title} size="large" />
      <Lines widths={detail} size="small" />
    </View>
  </Card>
);

// the fullscreen page that asks for a wallet's name
export const NameShape = () => (
  <>
    <Lines widths={[256, 70]} size="screen" tone="strong" />
    <Lines widths={[206]} size="medium" />
    <View style={{ height: 87, justifyContent: "center" }}>
      <Bar width={175} size="screen" tone="soft" />
    </View>
    <Lines widths={[316, 144]} size="medium" />
  </>
);

const Logos = () => (
  <View style={{ flexDirection: "row" }}>
    {(["strong", "soft", "strong"] as const).map((tone, index) => (
      <View key={index} style={{ marginLeft: index === 0 ? 0 : -9 }}>
        <Dot size={30} tone={tone} />
      </View>
    ))}
  </View>
);

const METHOD_CARD = {
  borderRadius: 24,
  gap: 16,
  justifyContent: "center",
  paddingHorizontal: 18,
} as const;

export const MethodsShape = () => (
  <>
    <Card outlined style={[METHOD_CARD, { height: 136 }]}>
      <Inline style={{ justifyContent: "space-between" }}>
        <View>
          <Bar width={155} size="large" />
          <Bar width={114} size="small" tone="soft" />
        </View>
        <Bar width={93} size="large" tone="soft" />
      </Inline>
      <Inline gap={12}>
        <Logos />
        <Lines widths={[185, 140]} size="small" />
      </Inline>
    </Card>
    <Tap>
      <Card outlined style={[METHOD_CARD, { height: 80 }]}>
        <Inline style={{ justifyContent: "space-between" }}>
          <View>
            <Bar width={180} size="large" />
            <Bar width={77} size="small" tone="soft" />
          </View>
          <Logos />
        </Inline>
      </Card>
    </Tap>
  </>
);

// a wallet's address, typed or pasted
export const AddressShape = ({ children }: { children?: ReactNode }) => (
  <>
    <Card
      style={{
        alignItems: "center",
        borderRadius: 16,
        flexDirection: "row",
        gap: 10,
        height: 50,
        paddingHorizontal: 14,
      }}
    >
      <Dot size={20} tone="soft" />
      <View style={{ flex: 1 }}>
        <Bar width={135} tone="soft" />
      </View>
      <Dot size={30} tone="accent" />
    </Card>
    <Lines
      widths={[267, 19, 223]}
      align="center"
      style={{ paddingBottom: children ? 56 : 42, paddingTop: 46 }}
    />
    {children ? (
      <View style={{ paddingBottom: 4 }}>
        <Tap>{children}</Tap>
      </View>
    ) : null}
  </>
);

// a wallet's picture and name
export const DetailsShape = ({ children }: { children?: ReactNode }) => (
  <>
    <View style={{ alignItems: "center", paddingBottom: 16 }}>
      <Dot size={108} tone="soft" />
    </View>
    <Card
      style={{
        alignItems: "center",
        borderRadius: 24,
        height: 48,
        justifyContent: "center",
      }}
    >
      <Bar width={120} tone="soft" />
    </Card>
    {children ? (
      <View style={{ paddingBottom: 4, paddingTop: 12 }}>
        <Tap>{children}</Tap>
      </View>
    ) : null}
  </>
);

const COINS = [
  [46, 46],
  [93, 58],
  [63, 55],
] as const;

// what a deposit takes, under a mark and a title of its own instead of a header
export const StablecoinsShape = ({
  top,
  gap,
  children,
}: {
  // the room above the text and between its parts
  top: number;
  gap: number;
  children?: ReactNode;
}) => {
  const colors = useSkeletonColors();

  return (
    <View style={{ paddingBottom: children ? 4 : 0, paddingHorizontal: 8 }}>
      <View
        style={{
          backgroundColor: colors.card,
          gap: 16,
          marginHorizontal: -36,
          paddingBottom: 30,
          paddingHorizontal: 36,
          paddingTop: 29,
        }}
      >
        <View style={{ alignItems: "flex-end", marginRight: -8 }}>
          <Dot size={40} tone="soft" />
        </View>
        <View style={{ marginTop: -16 }}>
          <Dot size={52} />
        </View>
        <Bar width={255} size="screen" />
        <Inline gap={8}>
          <Dot size={22} tone="soft" />
          <Bar width={203} size="small" tone="soft" />
        </Inline>
      </View>
      <Stack gap={gap} style={{ paddingTop: top }}>
        <Lines widths={[293, 61, 268, 44, 202]} size="medium" />
        <View>
          {COINS.map(([name, ticker], index) => (
            <Inline
              key={index}
              gap={12}
              style={{
                backgroundColor: index % 2 === 0 ? colors.card : undefined,
                borderRadius: 16,
                height: 48,
                marginTop: index === 0 ? 0 : 8,
                paddingHorizontal: 16,
              }}
            >
              <Dot size={28} />
              <View style={{ flex: 1 }}>
                <Bar width={name} />
              </View>
              <Bar width={ticker} tone="soft" />
            </Inline>
          ))}
        </View>
        <Lines widths={[284, 189]} size="small" />
        {children ? <Tap>{children}</Tap> : null}
      </Stack>
    </View>
  );
};
