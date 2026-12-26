import type { CountryCode } from "@/features/how-it-works/parcel/countries";
import {
  ACCRA,
  LISBON,
  type Place,
  TORONTO,
} from "@/features/how-it-works/parcel/places";

export type Destination = Extract<CountryCode, "ca" | "gh" | "pt">;

export const DESTINATIONS = ["gh", "ca", "pt"] as const;

export const RECIPIENTS: Record<
  Destination,
  { place: Place; name: string; address: string }
> = {
  gh: { place: ACCRA, name: "Kofi Mensah", address: "14 Oxford Street, Osu" },
  ca: { place: TORONTO, name: "Jordan Lee", address: "220 Queen Street West" },
  pt: { place: LISBON, name: "Ana Costa", address: "Rua Augusta 58" },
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
