import { useEffect } from "react";

export const OnShow = ({ run }: { run: () => void }) => {
  useEffect(run, [run]);

  return null;
};
