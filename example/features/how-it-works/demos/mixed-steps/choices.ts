import type { CountryCode } from "@/features/how-it-works/parcel/countries";
import {
  LISBON,
  type Place,
  TOKYO,
  TORONTO,
} from "@/features/how-it-works/parcel/places";

export type Destination = Extract<CountryCode, "ca" | "jp" | "pt">;

export const DESTINATIONS = ["ca", "jp", "pt"] as const;

export const RECIPIENTS: Record<
  Destination,
  {
    place: Place;
    name: string;
    email: string;
    street: string;
  }
> = {
  ca: {
    place: TORONTO,
    name: "Justin Brown",
    email: "justin@example.com",
    street: "220 Queen Street West",
  },
  jp: {
    place: TOKYO,
    name: "Yuki Tanaka",
    email: "yuki@example.com",
    street: "2-11-3 Meguro",
  },
  pt: {
    place: LISBON,
    name: "Ana Costa",
    email: "ana@example.com",
    street: "Rua Augusta 58",
  },
};

export const BOXES = [
  {
    label: "Small",
    title: "Small Box",
    weight: "2 kg",
    sides: "30 × 20 × 10 cm",
    extra: 0,
    iconSize: 24,
  },
  {
    label: "Medium",
    title: "Medium Box",
    weight: "5 kg",
    sides: "40 × 30 × 20 cm",
    extra: 10,
    iconSize: 34,
  },
  {
    label: "Large",
    title: "Large Box",
    weight: "10 kg",
    sides: "60 × 40 × 30 cm",
    extra: 20,
    iconSize: 44,
  },
] as const;

export type Box = (typeof BOXES)[number];
