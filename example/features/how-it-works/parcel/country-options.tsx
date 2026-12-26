import { Option, Options } from "@/shared/tray/option";
import { type CountryCode, countryOf, inDays } from "./countries";
import { Flag } from "./flag";

export const CountryOptions = <Code extends CountryCode>({
  codes,
  selected,
  onSelect,
}: {
  codes: readonly Code[];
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
