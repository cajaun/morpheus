import { useMemo } from "react";
import { Tray } from "react-native-morpheus";
import { FieldShell } from "@/features/components/kit/field-shell";
import { trayTextInputStyle } from "@/features/components/kit/input-styles";
import type { HelpKind } from "./types";

export const ComposeSupportStep = ({
  flow,
  subject,
  details,
  onChangeSubject,
  onChangeDetails,
}: {
  flow: HelpKind;
  subject: string;
  details: string;
  onChangeSubject: (value: string) => void;
  onChangeDetails: (value: string) => void;
}) => {
  const flowCopy = useMemo(() => {
    switch (flow) {
      case "feedback":
        return {
          title: "Share Feedback",
          detailsPlaceholder:
            "Tell us what could be better or what's working well",
        };
      case "other":
        return {
          title: "Something Else",
          detailsPlaceholder:
            "Request features, leave a comment, or tell us anything else",
        };
      case "bug":
      default:
        return {
          title: "Report a Bug",
          detailsPlaceholder:
            "Describe the issue in more detail,\nincluding steps to reproduce",
        };
    }
  }, [flow]);

  return (
    <Tray.Body>
      <Tray.Section style={{ gap: 16 }}>
        <FieldShell>
          <Tray.TextInput
            value={subject}
            onChangeText={onChangeSubject}
            autoCapitalize="sentences"
            autoCorrect={false}
            autoFocus
            autoComplete="off"
            clearButtonMode="while-editing"
            placeholder="Subject"
            placeholderTextColor="#C8CBD1"
            returnKeyType="next"
            smartInsertDelete={false}
            spellCheck={false}
            textContentType="none"
            style={{ ...trayTextInputStyle, height: 28 }}
          />
        </FieldShell>

        <FieldShell style={{ minHeight: 170 }}>
          <Tray.TextInput
            value={details}
            onChangeText={onChangeDetails}
            autoCapitalize="sentences"
            autoCorrect={false}
            autoComplete="off"
            multiline
            placeholder={flowCopy.detailsPlaceholder}
            placeholderTextColor="#C8CBD1"
            smartInsertDelete={false}
            spellCheck={false}
            textAlignVertical="top"
            textContentType="none"
            style={{ ...trayTextInputStyle, minHeight: 142 }}
          />
        </FieldShell>
      </Tray.Section>
    </Tray.Body>
  );
};
