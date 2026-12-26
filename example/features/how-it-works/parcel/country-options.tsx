import { Option, Options } from "@/features/how-it-works/kit/option";
import { type CountryCode, countryOf, inDays } from "./countries";
import { Flag } from "./flag";

// a few countries to send to, each with its price, picked in place or leading on to the next step
export const CountryOptions = <Code extends CountryCode>({
  codes,
  selected,
  onSelect,
}: {
  codes: readonly Code[];
  // left out when a tap moves on
  selected?: Code;
  onSelect: (code: Code) => void;
}) => (
  <Options>
    {codes.map((code) => {
      const { days, name, price } = countryOf(code);

      return (
        <Option
          key={code}
          lead={<Flag code={code} />}
          title={name}
          detail={`From $${price}, ${inDays(days)}`}
          selected={selected === undefined ? undefined : code === selected}
          onPress={() => onSelect(code)}
        />
      );
    })}
  </Options>
);
