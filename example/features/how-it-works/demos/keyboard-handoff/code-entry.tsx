import { type Ref, useImperativeHandle, useState } from "react";
import { CodeField } from "@/shared/tray/code-field/code-field";
import { buzzError } from "@/shared/tray/haptics";
import { FlagNote } from "@/features/how-it-works/parcel/flag";

const CODE = "482160";

export type CodeEntryRef = { confirm: () => boolean };

export const CodeEntry = ({
  phone,
  ref,
}: {
  phone: string;
  ref: Ref<CodeEntryRef>;
}) => {
  const [code, setCode] = useState("");
  const [rejected, setRejected] = useState(false);
  const [rejections, setRejections] = useState(0);

  const confirm = () => {
    if (code === CODE) {
      return true;
    }

    buzzError();
    setCode("");
    setRejected(true);
    setRejections((count) => count + 1);

    return false;
  };

  useImperativeHandle(ref, () => ({ confirm }));

  return (
    <>
      <CodeField
        value={code}
        onChange={(next) => {
          setCode(next);
          setRejected(false);
        }}
        onFilled={confirm}
        rejected={rejected}
        rejections={rejections}
      />
      <FlagNote code="jm" tone={rejected ? "error" : "muted"}>
        {rejected
          ? "That's not the one. Try 482 160."
          : `Sent to ${phone.trim() || "your phone"}. It's 482 160.`}
      </FlagNote>
    </>
  );
};
