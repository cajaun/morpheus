import {
  type AddressField,
  AddressForm,
} from "@/features/how-it-works/parcel/address-form";
import { OnShow } from "@/shared/tray/on-show";
import { type Destination, RECIPIENTS } from "./choices";

export type AddressKey = "street" | "apartment" | "city" | "postcode" | "note";

export type Address = Partial<Record<AddressKey, string>>;

const fieldsFor = (destination: Destination) => {
  const { apartment, place, postcode, street } = RECIPIENTS[destination];

  return [
    { key: "street", placeholder: street, capitalize: "words" },
    { key: "apartment", placeholder: apartment, capitalize: "words" },
    { key: "city", placeholder: place.city, capitalize: "words" },
    { key: "postcode", placeholder: postcode, capitalize: "characters" },
    {
      key: "note",
      placeholder: "Anything the courier should know",
      capitalize: "sentences",
    },
  ] as const satisfies readonly AddressField[];
};

export const AddressBody = ({
  destination,
  address,
  onChange,
  onShow,
}: {
  destination: Destination;
  address: Address;
  onChange: (key: AddressKey, text: string) => void;
  onShow: () => void;
}) => (
  <>
    <OnShow run={onShow} />
    <AddressForm
      fields={fieldsFor(destination)}
      address={address}
      onChange={onChange}
    />
  </>
);
