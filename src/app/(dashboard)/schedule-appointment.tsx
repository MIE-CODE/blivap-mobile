import { Button } from "@/components/button";
import { Dropdown } from "@/components/dropdown";
import { Header } from "@/components/header";
import { ThemedDatePicker } from "@/components/themed-date-picker";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { WelfareBreakdown } from "@/components/ui/donate/welfare-breakdown";
import { Fonts } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { parseWelfare } from "@/utils/welfare";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet } from "react-native";
import Toast from "react-native-toast-message";
import { $api } from "../../../services/api-client";
import type { Hospital } from "../../../services/hospitals.service";
import { listFromResponse, pickString } from "../../utils/api-lists";
import { getErrorMessage } from "../../../utils/lib";
import { useAppSelector } from "../../../stores/hooks";

const TIME_SLOTS = [
  "08:00",
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
];

function parseHospitals(body: unknown): Hospital[] {
  return listFromResponse(body).flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const record = item as Record<string, unknown>;
    const id = pickString(record.id ?? record._id);
    const name = pickString(record.name);
    if (!id || !name) return [];
    return [
      {
        id,
        name,
        city: pickString(record.city) ?? undefined,
        state: pickString(record.state) ?? undefined,
      },
    ];
  });
}

export default function ScheduleAppointment() {
  const theme = useTheme();
  const user = useAppSelector((s) => s.auth.user);
  const { donorId } = useLocalSearchParams<{ donorId?: string }>();
  const id = Array.isArray(donorId) ? donorId[0] : donorId;
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [hospitalId, setHospitalId] = useState<string | null>(null);
  const [date, setDate] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [quote, setQuote] = useState<ReturnType<typeof parseWelfare>>(null);

  useEffect(() => {
    void $api.hospitals
      .list({ page: 1, limit: 50 })
      .then((res) => setHospitals(parseHospitals(res)))
      .catch((error) =>
        Toast.show({
          type: "error",
          text1: getErrorMessage(error, "Could not load hospitals"),
        }),
      )
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!id) return;
    void $api.bookings
      .meetupCareQuote({ donorId: id, hospitalId: hospitalId ?? undefined })
      .then((res) => setQuote(parseWelfare(res)))
      .catch(() => setQuote(null));
  }, [hospitalId, id]);

  const canSubmit = Boolean(id && hospitalId && date && time);
  const scheduledAt = useMemo(() => {
    if (!date || !time) return null;
    const day = date.slice(0, 10);
    return new Date(`${day}T${time}:00`).toISOString();
  }, [date, time]);

  const submit = async () => {
    if (!canSubmit || !scheduledAt || !id || !hospitalId) return;
    if (user?.nationalIdentificationNumberVerified !== true) {
      Toast.show({ type: "error", text1: "Verify your ID before booking." });
      return;
    }
    if (new Date(scheduledAt).getTime() < Date.now()) {
      Toast.show({ type: "error", text1: "That time has already passed." });
      return;
    }
    try {
      setSaving(true);
      await $api.bookings.request({
        donorUserId: id,
        hospitalId,
        scheduledAt,
      });
      Toast.show({ type: "success", text1: "Appointment request sent" });
      router.replace("/bookings");
    } catch (error) {
      Toast.show({
        type: "error",
        text1: getErrorMessage(error, "Could not create the booking"),
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <ThemedView safe style={styles.container}>
      <Header title="Schedule appointment" />
      {loading ? <ActivityIndicator color={theme.primary} /> : null}
      <ScrollView contentContainerStyle={{ gap: 16, paddingBottom: 24 }}>
        <Dropdown
          label="Hospital"
          placeholder="Select hospital"
          options={hospitals.map((hospital) => ({
            label: [hospital.name, hospital.city].filter(Boolean).join(" · "),
            value: hospital.id,
          }))}
          value={hospitalId}
          onChange={setHospitalId}
        />
        <ThemedDatePicker
          label="Date"
          placeholder="Select date"
          value={date}
          minimumDate={new Date()}
          onChange={setDate}
        />
        <ThemedText style={styles.label}>Time</ThemedText>
        <ThemedView style={styles.slots}>
          {TIME_SLOTS.map((slot) => {
            const selected = time === slot;
            return (
              <Pressable
                key={slot}
                onPress={() => setTime(slot)}
                style={[
                  styles.slot,
                  {
                    borderColor: selected ? theme.primary : theme.hairline,
                    backgroundColor: selected ? theme.tint : theme.card,
                  },
                ]}
              >
                <ThemedText
                  style={{ color: selected ? theme.primary : theme.text }}
                >
                  {slot}
                </ThemedText>
              </Pressable>
            );
          })}
        </ThemedView>
        {quote ? <WelfareBreakdown welfare={quote} /> : null}
        <Button
          size="large"
          disabled={!canSubmit || saving}
          loading={saving}
          onPress={() => void submit()}
        >
          Send request
        </Button>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  label: { fontFamily: Fonts.inter.semiBold, fontSize: 14 },
  slots: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  slot: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
});
