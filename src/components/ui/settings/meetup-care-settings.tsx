import { Button } from "@/components/button";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useTheme } from "@/hooks/use-theme";
import { useEffect, useState } from "react";
import { Pressable } from "react-native";
import Toast from "react-native-toast-message";
import { $api } from "../../../../services/api-client";
import { asRecord, pickString } from "../../../utils/api-lists";
import { getErrorMessage } from "../../../../utils/lib";

export function MeetupCareSettings() {
  const theme = useTheme();
  const [coverage, setCoverage] = useState<"self" | "requester">("self");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    void $api.donors.me().then((res) => {
      const row = asRecord(res.data) ?? asRecord(res);
      const care = asRecord(row?.meetupCare);
      const next = pickString(care?.coverage);
      if (next === "self" || next === "requester") setCoverage(next);
    });
  }, []);

  return (
    <ThemedView style={{ gap: 10, marginTop: 8 }}>
      <ThemedText>Meetup care</ThemedText>
      <ThemedText style={{ color: theme.textSecondary }}>
        Choose whether you cover meetup expenses or ask the requester.
      </ThemedText>
      {(["self", "requester"] as const).map((value) => (
        <Pressable
          key={value}
          onPress={() => setCoverage(value)}
          style={{
            borderWidth: 1,
            borderColor: coverage === value ? theme.primary : theme.hairline,
            borderRadius: 10,
            padding: 12,
          }}
        >
          <ThemedText>
            {value === "self" ? "I'll cover it" : "Ask the requester"}
          </ThemedText>
        </Pressable>
      ))}
      <Button
        loading={saving}
        onPress={() => {
          setSaving(true);
          void $api.donors
            .saveMeetupCare({ coverage, items: [] })
            .then(() =>
              Toast.show({ type: "success", text1: "Meetup care saved" }),
            )
            .catch((error) =>
              Toast.show({
                type: "error",
                text1: getErrorMessage(error, "Could not save meetup care"),
              }),
            )
            .finally(() => setSaving(false));
        }}
      >
        Save meetup care
      </Button>
    </ThemedView>
  );
}
