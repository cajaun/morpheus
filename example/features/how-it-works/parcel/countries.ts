// every country the demos send to, what the lightest parcel costs in dollars and how many days it takes
const LIST = [
  ["ar", "Argentina", 34, 6],
  ["au", "Australia", 42, 8],
  ["bs", "Bahamas", 16, 3],
  ["bb", "Barbados", 15, 3],
  ["be", "Belgium", 30, 5],
  ["br", "Brazil", 32, 6],
  ["ca", "Canada", 24, 4],
  ["cl", "Chile", 34, 6],
  ["co", "Colombia", 26, 5],
  ["dk", "Denmark", 31, 5],
  ["eg", "Egypt", 37, 7],
  ["fr", "France", 29, 5],
  ["de", "Germany", 29, 5],
  ["gh", "Ghana", 36, 7],
  ["in", "India", 38, 7],
  ["ie", "Ireland", 28, 5],
  ["it", "Italy", 30, 5],
  ["jm", "Jamaica", 6, 1],
  ["jp", "Japan", 40, 7],
  ["ke", "Kenya", 38, 7],
  ["mx", "Mexico", 25, 4],
  ["nl", "Netherlands", 29, 5],
  ["ng", "Nigeria", 36, 7],
  ["no", "Norway", 32, 6],
  ["pt", "Portugal", 30, 5],
  ["za", "South Africa", 39, 8],
  ["kr", "South Korea", 40, 7],
  ["es", "Spain", 29, 5],
  ["tt", "Trinidad and Tobago", 15, 3],
  ["gb", "United Kingdom", 27, 4],
  ["us", "United States", 22, 3],
] as const;

export type CountryCode = (typeof LIST)[number][0];

export const COUNTRIES: readonly {
  code: CountryCode;
  name: string;
  price: number;
  days: number;
}[] = LIST.map(([code, name, price, days]) => ({ code, name, price, days }));

export const countryOf = (code: CountryCode) =>
  COUNTRIES.find((country) => country.code === code)!;

export const inDays = (days: number) =>
  `${days} ${days === 1 ? "day" : "days"}`;

// what a phone number there starts with
export const DIAL_CODES: Record<CountryCode, string> = {
  ar: "+54",
  au: "+61",
  bs: "+1 242",
  bb: "+1 246",
  be: "+32",
  br: "+55",
  ca: "+1",
  cl: "+56",
  co: "+57",
  dk: "+45",
  eg: "+20",
  fr: "+33",
  de: "+49",
  gh: "+233",
  in: "+91",
  ie: "+353",
  it: "+39",
  jm: "+1 876",
  jp: "+81",
  ke: "+254",
  mx: "+52",
  nl: "+31",
  ng: "+234",
  no: "+47",
  pt: "+351",
  za: "+27",
  kr: "+82",
  es: "+34",
  tt: "+1 868",
  gb: "+44",
  us: "+1",
};

// circle-flags by HatScripts, MIT
export const FLAGS: Record<CountryCode, number> = {
  ar: require("@/assets/flags/ar.png"),
  au: require("@/assets/flags/au.png"),
  bs: require("@/assets/flags/bs.png"),
  bb: require("@/assets/flags/bb.png"),
  be: require("@/assets/flags/be.png"),
  br: require("@/assets/flags/br.png"),
  ca: require("@/assets/flags/ca.png"),
  cl: require("@/assets/flags/cl.png"),
  co: require("@/assets/flags/co.png"),
  dk: require("@/assets/flags/dk.png"),
  eg: require("@/assets/flags/eg.png"),
  fr: require("@/assets/flags/fr.png"),
  de: require("@/assets/flags/de.png"),
  gh: require("@/assets/flags/gh.png"),
  in: require("@/assets/flags/in.png"),
  ie: require("@/assets/flags/ie.png"),
  it: require("@/assets/flags/it.png"),
  jm: require("@/assets/flags/jm.png"),
  jp: require("@/assets/flags/jp.png"),
  ke: require("@/assets/flags/ke.png"),
  mx: require("@/assets/flags/mx.png"),
  nl: require("@/assets/flags/nl.png"),
  ng: require("@/assets/flags/ng.png"),
  no: require("@/assets/flags/no.png"),
  pt: require("@/assets/flags/pt.png"),
  za: require("@/assets/flags/za.png"),
  kr: require("@/assets/flags/kr.png"),
  es: require("@/assets/flags/es.png"),
  tt: require("@/assets/flags/tt.png"),
  gb: require("@/assets/flags/gb.png"),
  us: require("@/assets/flags/us.png"),
};
