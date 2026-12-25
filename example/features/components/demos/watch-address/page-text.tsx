import React from "react";
import { Text } from "react-native";

export const PageTitle = ({ children }: { children: React.ReactNode }) => (
  <Text
    className="font-semibold text-[#2D2E30]"
    style={{ fontSize: 32, lineHeight: 34, letterSpacing: 0.2 }}
  >
    {children}
  </Text>
);

export const PageSubtitle = ({ children }: { children: React.ReactNode }) => (
  <Text
    className="font-medium text-[#A0A4AA]"
    style={{ fontSize: 21, lineHeight: 28, letterSpacing: 0.15 }}
  >
    {children}
  </Text>
);
