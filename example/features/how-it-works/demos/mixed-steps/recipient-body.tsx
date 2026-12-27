import { Note } from "@/shared/tray/text";
import {
  FieldForm,
  type FormField,
} from "@/features/how-it-works/parcel/field-form";
import { type Destination, RECIPIENTS } from "./choices";

type RecipientKey = "name" | "email";

export type Recipient = Partial<Record<RecipientKey, string>>;

const fieldsFor = (destination: Destination) => {
  const { email, name } = RECIPIENTS[destination];

  return [
    { key: "name", placeholder: name, capitalize: "words" },
    { key: "email", placeholder: email, capitalize: "none" },
  ] as const satisfies readonly FormField[];
};

export const RecipientBody = ({
  destination,
  recipient,
  onChange,
}: {
  destination: Destination;
  recipient: Recipient;
  onChange: (key: RecipientKey, text: string) => void;
}) => (
  <FieldForm
    fields={fieldsFor(destination)}
    values={recipient}
    onChange={onChange}
  >
    <Note>We email them the tracking link.</Note>
  </FieldForm>
);
