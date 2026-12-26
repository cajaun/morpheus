import type { CountryCode } from "./countries";

export type Place = { code: CountryCode; city: string };

// the stops the demos send between
export const KINGSTON: Place = { code: "jm", city: "Kingston" };
export const TORONTO: Place = { code: "ca", city: "Toronto" };
export const TOKYO: Place = { code: "jp", city: "Tokyo" };
export const LISBON: Place = { code: "pt", city: "Lisbon" };
export const LONDON: Place = { code: "gb", city: "London" };
export const ACCRA: Place = { code: "gh", city: "Accra" };
export const NEW_YORK: Place = { code: "us", city: "New York" };
