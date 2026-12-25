import { View } from "react-native";
import {
  AddressShape,
  DetailsShape,
  MethodsShape,
  StablecoinsShape,
} from "@/features/components/kit/skeleton";
import {
  Bar,
  Card,
  Dot,
  Lines,
  type SkeletonStep,
  StepButton,
  Tap,
  useSkeletonColors,
} from "@/shared/skeleton";

const CurrencyShape = ({ name, ticker }: { name: number; ticker: number }) => (
  <Card
    outlined
    style={{
      alignItems: "center",
      borderRadius: 24,
      flexDirection: "row",
      gap: 19,
      height: 96,
      paddingHorizontal: 20,
    }}
  >
    <Dot size={43} />
    <View style={{ gap: 4 }}>
      <Bar width={name} size="large" />
      <Bar width={ticker} tone="soft" />
    </View>
  </Card>
);

const NetworkShape = ({
  name,
  soon = false,
}: {
  name: number;
  soon?: boolean;
}) => (
  <Card
    outlined
    style={{
      alignItems: "center",
      borderRadius: 24,
      flexDirection: "row",
      gap: 16,
      height: 72,
      paddingHorizontal: 18,
    }}
  >
    <Dot size={40} tone={soon ? "soft" : "strong"} />
    <View style={{ flex: 1 }}>
      <Bar width={name} size="large" tone={soon ? "soft" : "strong"} />
    </View>
    {soon ? <Bar width={110} tone="soft" /> : null}
  </Card>
);

// a code to scan, in squares big enough to survive the scaling
const CodePicture = () => {
  const colors = useSkeletonColors();

  return (
    <View
      style={{
        flex: 1,
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 10,
        padding: 26,
      }}
    >
      {Array.from({ length: 25 }, (_, index) => (
        <View
          key={index}
          style={{
            backgroundColor:
              (index * 7) % 3 === 0 ? colors.soft : colors.strong,
            borderRadius: 6,
            height: 31,
            width: 31,
          }}
        />
      ))}
    </View>
  );
};

// what the drawing on the page plays, step by step
export const STEPS: readonly SkeletonStep[] = [
  {
    title: 264,
    body: <MethodsShape />,
  },
  {
    body: (
      <StablecoinsShape top={24} gap={24}>
        <StepButton />
      </StablecoinsShape>
    ),
  },
  {
    title: 114,
    back: true,
    body: (
      <>
        <Tap>
          <CurrencyShape name={52} ticker={46} />
        </Tap>
        <CurrencyShape name={105} ticker={58} />
        <CurrencyShape name={72} ticker={55} />
      </>
    ),
  },
  {
    title: 105,
    back: true,
    body: (
      <>
        <Tap>
          <NetworkShape name={99} />
        </Tap>
        <NetworkShape name={55} soon />
        <NetworkShape name={107} soon />
        <NetworkShape name={90} soon />
        <NetworkShape name={116} soon />
      </>
    ),
  },
  {
    title: 113,
    back: true,
    body: (
      <View style={{ alignItems: "center", paddingBottom: 4 }}>
        <Lines widths={[282, 243]} size="medium" tone="strong" align="center" />
        <Card outlined style={{ height: 256, marginTop: 28, width: 256 }}>
          <CodePicture />
        </Card>
        <View style={{ paddingBottom: 12, paddingTop: 40 }}>
          <Dot size={20} />
        </View>
        <Lines widths={[255]} size="medium" align="center" />
        <Lines
          widths={[266, 75, 283]}
          size="small"
          align="center"
          style={{ paddingVertical: 10 }}
        />
        <View style={{ alignSelf: "stretch", paddingTop: 12 }}>
          <Tap>
            <StepButton tone="soft" />
          </Tap>
        </View>
      </View>
    ),
  },
  {
    title: 241,
    back: true,
    keyboard: true,
    body: (
      <AddressShape>
        <StepButton />
      </AddressShape>
    ),
  },
  {
    title: 193,
    back: true,
    keyboard: true,
    body: (
      <DetailsShape>
        <StepButton />
      </DetailsShape>
    ),
  },
];
