import type { SFSymbol } from "expo-symbols";

export const SPEEDS: readonly {
  id: string;
  label: string;
  icon: SFSymbol;
  days: string;
  route: string;
  price: number;
}[] = [
  {
    id: "standard",
    label: "Standard",
    icon: "box.truck",
    days: "4 days",
    route: "By road and air",
    price: 24,
  },
  {
    id: "express",
    label: "Express",
    icon: "airplane",
    days: "2 days",
    route: "On the next flight",
    price: 41,
  },
];

// the price covers this many kilograms
export const INCLUDED = 5;

export const EXTRA_KILOGRAM = 2;
