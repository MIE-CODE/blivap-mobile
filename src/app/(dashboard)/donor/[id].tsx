import { Button } from "@/components/button";
import { Header } from "@/components/header";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Fonts } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import {
  donorIsCoolingDown,
  parseDonorDetail,
  type DonorDetail,
} from "@/utils/donor-detail";
import { openRoute } from "@/utils/open-route";
import { useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Image, ScrollView, StyleSheet } from "react-native";
import { $api } from "../../../../services/api-client";
import { ApiError } from "../../../../services/fetcher";
import { listFromResponse } from "../../../utils/api-lists";
import { useAppSelector } from "../../../../stores/hooks";
import { getErrorMessage } from "../../../../utils/lib";

export default function DonorDetailScreen() {
  const theme = useTheme();
  const user = useAppSelector((s) => s.auth.user);
  const { id } = useLocalSearchParams<{ id: string }>();
  const donorId = Array.isArray(id) ? id[0] : id;
  const [donor, setDonor] = useState<DonorDetail | null>(null);
  const [ratings, setRatings] = useState<{ id: string; score: string; comment: string }[]>(
    [],
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!donorId) return;
    try {
      setError(null);
      const res = await $api.donors.getById(donorId);
      const parsed = parseDonorDetail(res);
      if (!parsed) {
        setError("Donor not found");
        setDonor(null);
        return;
      }
      setDonor(parsed);
      try {
        const ratingRes = await $api.donors.ratings(donorId);
        const rows = listFromResponse(ratingRes);
        setRatings(
          rows.flatMap((item, index) => {
            if (!item || typeof item !== "object") return [];
            const row = item as Record<string, unknown>;
            return [
              {
                id: String(row.id ?? index),
                score: String(row.score ?? row.rating ?? "—"),
                comment: String(row.comment ?? ""),
              },
            ];
          }),
        );
      } catch {
        setRatings([]);
      }
    } catch (err) {
      setDonor(null);
      setError(
        err instanceof ApiError && err.status === 404
          ? "Donor not found"
          : getErrorMessage(err, "Could not load this donor"),
      );
    } finally {
      setLoading(false);
    }
  }, [donorId]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void load();
    }, 0);
    return () => clearTimeout(timer);
  }, [load]);

  const blocked = donor ? donorIsCoolingDown(donor) : false;

  return (
    <ThemedView safe style={styles.container}>
      <Header title="Donor profile" />
      {loading ? <ActivityIndicator color={theme.primary} /> : null}
      {error ? (
        <ThemedView style={{ gap: 12 }}>
          <ThemedText>{error}</ThemedText>
          <Button
            onPress={() => {
              setLoading(true);
              void load();
            }}
          >
            Try again
          </Button>
        </ThemedView>
      ) : null}
      {donor ? (
        <ScrollView contentContainerStyle={{ gap: 16, paddingBottom: 24 }}>
          <ThemedView
            style={[
              styles.card,
              { backgroundColor: theme.card, borderColor: theme.hairline },
            ]}
          >
            {donor.profileImage ? (
              <Image source={{ uri: donor.profileImage }} style={styles.avatar} />
            ) : (
              <ThemedView
                style={[styles.avatar, { backgroundColor: theme.muted }]}
              />
            )}
            <ThemedText style={styles.blood}>{donor.bloodType}</ThemedText>
            <ThemedText style={{ color: theme.textSecondary }}>
              {donor.location || "Location unavailable"}
            </ThemedText>
            <ThemedText>
              {donor.isActiveDonor ? "Active donor" : donor.eligibilityStatus}
            </ThemedText>
            {blocked ? (
              <ThemedText style={{ color: theme.primary }}>
                This donor is currently unavailable
                {donor.cooldownEndsAt
                  ? ` until ${new Date(donor.cooldownEndsAt).toLocaleDateString()}`
                  : ""}
                .
              </ThemedText>
            ) : null}
          </ThemedView>
          <ThemedView style={styles.stats}>
            <Stat
              label="Rating"
              value={donor.ratingCount ? donor.averageRating.toFixed(1) : "—"}
            />
            <Stat label="Donations" value={String(donor.donations)} />
            <Stat label="Bookings" value={String(donor.completedBookings)} />
          </ThemedView>
          {ratings.length ? (
            <ThemedView
              style={[
                styles.card,
                { backgroundColor: theme.card, borderColor: theme.hairline },
              ]}
            >
              <ThemedText style={styles.section}>Recent ratings</ThemedText>
              {ratings.slice(0, 5).map((item) => (
                <ThemedView key={item.id} style={{ gap: 4, alignSelf: "stretch" }}>
                  <ThemedText>{item.score} / 5</ThemedText>
                  {item.comment ? (
                    <ThemedText style={{ color: theme.textSecondary }}>
                      {item.comment}
                    </ThemedText>
                  ) : null}
                </ThemedView>
              ))}
            </ThemedView>
          ) : null}
          {donor.screeningQuestions.length ? (
            <ThemedView
              style={[
                styles.card,
                { backgroundColor: theme.card, borderColor: theme.hairline },
              ]}
            >
              <ThemedText style={styles.section}>Typed screening</ThemedText>
              {donor.screeningQuestions.map((question) => (
                <ThemedView key={question.id} style={{ gap: 4 }}>
                  <ThemedText>{question.text}</ThemedText>
                  <ThemedText style={{ color: theme.textSecondary }}>
                    {question.answer}
                  </ThemedText>
                </ThemedView>
              ))}
            </ThemedView>
          ) : null}
          <Button
            disabled={blocked}
            onPress={() => {
              if (!user?.nationalIdentificationNumberVerified) {
                openRoute({
                  pathname: "/donate-blood/verify-identity",
                  params: { donorId: donor.id },
                });
                return;
              }
              openRoute({
                pathname: "/schedule-appointment",
                params: { donorId: donor.id },
              });
            }}
          >
            Continue
          </Button>
        </ScrollView>
      ) : null}
    </ThemedView>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  const theme = useTheme();
  return (
    <ThemedView style={[styles.stat, { backgroundColor: theme.muted }]}>
      <ThemedText type="xSmall" style={{ color: theme.textSecondary }}>
        {label}
      </ThemedText>
      <ThemedText style={{ fontFamily: Fonts.inter.semiBold }}>{value}</ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  card: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    gap: 8,
    alignItems: "center",
  },
  avatar: { width: 80, height: 80, borderRadius: 40 },
  blood: { fontFamily: Fonts.inter.bold, fontSize: 24 },
  stats: { flexDirection: "row", gap: 8 },
  stat: { flex: 1, borderRadius: 12, padding: 12, gap: 4 },
  section: {
    fontFamily: Fonts.inter.semiBold,
    fontSize: 15,
    alignSelf: "flex-start",
  },
});
