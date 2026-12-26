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
    street: string;
    apartment: string;
    postcode: string;
  }
> = {
  ca: {
    place: TORONTO,
    name: "Justin Brown",
    street: "220 Queen Street West",
    apartment: "Apartment 4",
    postcode: "M5V 1Z4",
  },
  jp: {
    place: TOKYO,
    name: "Yuki Tanaka",
    street: "2-11-3 Meguro",
    apartment: "Room 502",
    postcode: "153-0063",
  },
  pt: {
    place: LISBON,
    name: "Ana Costa",
    street: "Rua Augusta 58",
    apartment: "Third floor",
    postcode: "1100-053",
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
