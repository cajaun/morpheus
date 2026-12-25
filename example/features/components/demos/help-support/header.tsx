import { useTrayNavigation } from "react-native-morpheus";
import { StepHeader } from "@/features/components/kit/step-header";

// its close button goes back a step, from the first one that closes the tray
export const SupportHeader = ({ title }: { title: string }) => {
  const { back } = useTrayNavigation();

  return <StepHeader title={title} weight="font-medium" onClose={back} />;
};
