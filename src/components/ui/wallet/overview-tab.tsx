import { Spacer } from "@/components/spacer";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Fonts } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { useWallet } from "@/hooks/use-wallet";
import { formatKobo } from "@/utils/welfare";
import { openRoute } from "@/utils/open-route";
import { shadowStyle } from "@/utils/shadow";
import { ActivityIndicator, Pressable, StyleSheet } from "react-native";

export const OverviewTab = () => {
  const theme = useTheme();
  const { wallet, loading } = useWallet();
  const recent = wallet.entries.slice(0, 6);

  return (
    <ThemedView>
      <ThemedView
        style={{
          flexDirection: "row",
          gap: 16,
          paddingHorizontal: 20,
          width: "100%",
        }}
      >
        <StatCard
          label={"Held\nfor bookings"}
          value={formatKobo(wallet.heldKobo)}
        />
        <StatCard
          label={"Payout\nin progress"}
          value={formatKobo(wallet.payoutHeldKobo)}
        />
      </ThemedView>
      <Spacer height={24} />
      <ThemedView
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          paddingHorizontal: 20,
          alignItems: "center",
        }}
      >
        <ThemedText>Wallet activity</ThemedText>
        <Pressable onPress={() => openRoute("/wallet-history")}>
          <ThemedText type="smallBold" style={{ color: theme.primary }}>
            View All
          </ThemedText>
        </Pressable>
      </ThemedView>
      <Spacer height={6} />
      <ThemedView style={{ gap: 8, paddingHorizontal: 20, paddingVertical: 10 }}>
        {loading ? <ActivityIndicator color={theme.primary} /> : null}
        {!loading && recent.length === 0 ? (
          <ThemedText style={{ color: theme.textSecondary }}>
            Top-ups, welfare, and withdrawals will show up here.
          </ThemedText>
        ) : null}
        {recent.map((entry, index) => (
          <ThemedView
            key={`${entry.reference ?? "entry"}-${entry.createdAt ?? "na"}-${index}`}
            style={[
              styles.row,
              {
                backgroundColor: theme.card,
                ...shadowStyle({
                  color: theme.shadow,
                  opacity: 0.12,
                  radius: 4,
                }),
              },
            ]}
          >
            <ThemedView style={{ flex: 1, backgroundColor: "transparent" }}>
              <ThemedText style={styles.label}>{entry.label}</ThemedText>
              <ThemedText type="xSmall" style={{ color: theme.textSecondary }}>
                {entry.createdAt
                  ? new Date(entry.createdAt).toLocaleString()
                  : entry.status}
              </ThemedText>
            </ThemedView>
            <ThemedText
              style={{
                fontFamily: Fonts.inter.semiBold,
                color:
                  entry.direction === "credit"
                    ? theme.status.success
                    : theme.primary,
              }}
            >
              {entry.direction === "credit" ? "+" : "-"}
              {formatKobo(entry.amountKobo)}
            </ThemedText>
          </ThemedView>
        ))}
      </ThemedView>
    </ThemedView>
  );
};

function StatCard({ label, value }: { label: string; value: string }) {
  const theme = useTheme();
  return (
    <ThemedView
      style={[
        styles.wContainer,
        {
          backgroundColor: theme.card,
          ...shadowStyle({
            color: theme.shadow,
            opacity: 0.15,
            radius: 4,
          }),
        },
      ]}
    >
      <ThemedView>
        <ThemedText
          style={{
            fontFamily: Fonts.inter.semiBold,
            fontSize: 18,
            color: theme.text,
          }}
        >
          {value}
        </ThemedText>
        <Spacer height={9} />
        <ThemedText style={{ color: theme.textSecondary, fontSize: 15 }}>
          {label}
        </ThemedText>
      </ThemedView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  wContainer: {
    flex: 1,
    flexDirection: "row",
    padding: 10,
    borderRadius: 10,
    backgroundColor: "#ffffff",
    gap: 11,
    alignItems: "center",
    elevation: 4,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 10,
    padding: 12,
  },
  label: {
    fontFamily: Fonts.inter.semiBold,
    fontSize: 14,
  },
});
