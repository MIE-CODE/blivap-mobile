import { Button } from "@/components/button";
import { Header } from "@/components/header";
import { Spacer } from "@/components/spacer";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { ProfileSettingsItem } from "@/components/ui/profile/profile-settings-item";
import { ProfileStatCard } from "@/components/ui/profile/profile-stat-card";
import { Fonts } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { openRoute } from "@/utils/open-route";
import { shadowStyle } from "@/utils/shadow";
import { useEffect, useState } from "react";
import { Image, ScrollView, StyleSheet } from "react-native";
import { ApiError } from "../../../services/fetcher";
import { $api } from "../../../services/api-client";
import { useAppSelector } from "../../../stores/hooks";

const SETTINGS_ITEMS = [
  {
    label: "Personal Information",
    icon: "user" as const,
    href: "/settings/personal-information",
  },
  {
    label: "Bank Details",
    icon: "credit-card" as const,
    href: "/settings/bank-details",
  },
  {
    label: "Donation History",
    icon: "clock" as const,
    href: "/settings/donation-history",
  },
  {
    label: "Notification Settings",
    icon: "bell" as const,
    href: "/settings/notifications",
  },
  {
    label: "Privacy & Security",
    icon: "shield" as const,
    href: "/settings/privacy-security",
  },
  {
    label: "Help & Support",
    icon: "help-circle" as const,
    href: "/settings/help-support",
  },
  {
    label: "News",
    icon: "file-text" as const,
    href: "/news",
  },
  {
    label: "About Blivap",
    icon: "info" as const,
    href: "/about",
  },
  {
    label: "FAQ",
    icon: "help-circle" as const,
    href: "/faq",
  },
  {
    label: "Privacy",
    icon: "lock" as const,
    href: "/privacy",
  },
  {
    label: "Terms",
    icon: "book" as const,
    href: "/terms",
  },
  {
    label: "Learn",
    icon: "book-open" as const,
    href: "/learn",
  },
  {
    label: "Contact",
    icon: "mail" as const,
    href: "/contact",
  },
  {
    label: "Waitlist",
    icon: "smartphone" as const,
    href: "/waitlist",
  },
  {
    label: "Security disclosure",
    icon: "shield" as const,
    href: "/vulnerability",
  },
] as const;

export default function Profile() {
  const { user } = useAppSelector((s) => s.auth);
  const theme = useTheme();
  const [bloodType, setBloodType] = useState("Not registered");
  const [completedDonations, setCompletedDonations] = useState("0");
  const [reliabilityScore, setReliabilityScore] = useState("—");
  const [rating, setRating] = useState("—");

  useEffect(() => {
    let active = true;
    void $api.donors
      .me()
      .then((res) => {
        if (!active || !res.data) return;
        const profile = res.data;
        const type = profile.bloodType;
        if (typeof type === "string" && type) setBloodType(`${type} Blood Group`);
        const reliability = profile.reliability;
        const completed =
          reliability &&
          typeof reliability === "object" &&
          "completedBookings" in reliability
            ? Number(reliability.completedBookings)
            : null;
        if (completed != null && Number.isFinite(completed)) {
          setCompletedDonations(String(completed));
        }
        const score =
          reliability &&
          typeof reliability === "object" &&
          "score" in reliability
            ? Number(reliability.score)
            : Number(profile.reliabilityScore);
        if (Number.isFinite(score)) setReliabilityScore(String(score));
        const summary =
          profile.ratingSummary && typeof profile.ratingSummary === "object"
            ? (profile.ratingSummary as Record<string, unknown>)
            : null;
        const average = Number(summary?.average ?? profile.averageRating);
        const count = Number(summary?.count ?? profile.ratingCount);
        if (Number.isFinite(average) && count > 0) {
          setRating(average.toFixed(1));
        }
      })
      .catch((error) => {
        if (error instanceof ApiError && error.status === 404) return;
      });
    return () => {
      active = false;
    };
  }, []);

  const displayName =
    [user?.firstname, user?.lastname].filter(Boolean).join(" ") || "Member";
  const displayEmail = user?.email ?? "";

  return (
    <ThemedView safe style={styles.container}>
      <Header title="Profile" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <ThemedView style={styles.profileSection}>
          <Image
            source={{ uri: user?.profileImage ?? "" }}
            style={[styles.avatar, { borderColor: theme.primary }]}
          />
          <ThemedText style={styles.name}>{displayName}</ThemedText>
          <ThemedText
            type="small"
            style={{ color: theme.textSecondary }}
          >
            {displayEmail}
          </ThemedText>
          <Spacer height={12} />
          <ThemedView
            style={[styles.bloodGroupBadge, { backgroundColor: theme.primary }]}
          >
            <ThemedText style={styles.bloodGroupText}>
              {bloodType}
            </ThemedText>
          </ThemedView>
        </ThemedView>

        <ThemedView style={styles.statsRow}>
          <ProfileStatCard value={completedDonations} label="Total Donations" />
          <ProfileStatCard
            value={reliabilityScore}
            label="Reliability"
            valueColor={theme.status.success}
          />
          <ProfileStatCard value={rating} label="Rating" />
        </ThemedView>

        <ThemedView style={styles.settingsSection}>
          <ThemedText
            style={[styles.sectionLabel, { color: theme.textSecondary }]}
          >
            ACCOUNT SETTINGS
          </ThemedText>
          <ThemedView
            style={[
              styles.settingsCard,
              {
                backgroundColor: theme.card,
                ...shadowStyle({
                  color: theme.shadow,
                  offsetY: 1,
                  opacity: 0.08,
                  radius: 4,
                }),
              },
            ]}
          >
            {SETTINGS_ITEMS.map((item, index) => (
              <ProfileSettingsItem
                key={item.label}
                label={item.label}
                icon={item.icon}
                showDivider={index < SETTINGS_ITEMS.length - 1}
                onPress={() => openRoute(item.href)}
              />
            ))}
          </ThemedView>
        </ThemedView>

        <Button
          variant="outline"
          size="large"
          onPress={() => openRoute("/settings/logout")}
          style={{
            borderColor: theme.primary,
            backgroundColor: "transparent",
          }}
          textStyle={{
            color: theme.primary,
            fontFamily: Fonts.inter.bold,
            fontSize: 16,
          }}
        >
          Log Out
        </Button>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 32,
    gap: 24,
  },
  profileSection: {
    alignItems: "center",
    gap: 4,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 2,
    marginBottom: 8,
  },
  name: {
    fontFamily: Fonts.inter.bold,
    fontSize: 24,
    lineHeight: 32,
  },
  bloodGroupBadge: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
  },
  bloodGroupText: {
    color: "#ffffff",
    fontFamily: Fonts.inter.semiBold,
    fontSize: 13,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
  },
  settingsSection: {
    gap: 12,
  },
  sectionLabel: {
    fontFamily: Fonts.inter.semiBold,
    fontSize: 12,
    letterSpacing: 0.5,
  },
  settingsCard: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    overflow: "hidden",
    elevation: 2,
  },
});
