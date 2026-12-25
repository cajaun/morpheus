import { Text } from "react-native";
import { trayDemoText } from "@/shared/theme/tokens";

export const SheetTitle = ({ children }: { children: string }) => (
  <Text className="font-semibold" style={trayDemoText.Title2}>
    {children}
  </Text>
);

export const PageTitle = ({ children }: { children: string }) => (
  <Text className="font-semibold" style={trayDemoText.LargeTitle}>
    {children}
  </Text>
);

export const Paragraph = ({ children }: { children: string }) => (
  <Text className="text-[#7F7F7F] font-medium" style={trayDemoText.Title3}>
    {children}
  </Text>
);
