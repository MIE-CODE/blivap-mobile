import { Spacer } from "@/components/spacer";
import { Line } from "@/components/themed-line";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { EarningHistoryCard } from "@/components/ui/wallet/earning-history-card";
import { Fonts } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { useWallet } from "@/hooks/use-wallet";
import { formatKobo } from "@/utils/welfare";
import { shadowStyle } from "@/utils/shadow";
import { ActivityIndicator, StyleSheet } from "react-native";

function monthKey(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return `${date.getFullYear()}-${date.getMonth()}`;
}

export const EarningsTab = () => {
  const theme = useTheme();
  const { wallet, loading } = useWallet();
  const credits = wallet.entries.filter(
    (entry) =>
      entry.direction === "credit" &&
      (entry.type === "welfare_reimbursement" ||
        entry.type === "welfare_refund" ||
        entry.type === "withdrawal_reversal"),
  );
  const now = new Date();
  const thisMonth = `${now.getFullYear()}-${now.getMonth()}`;
  const last = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastMonth = `${last.getFullYear()}-${last.getMonth()}`;
  const sum = (rows: typeof credits) =>
    rows.reduce((total, entry) => total + entry.amountKobo, 0);
  const allTime = sum(credits);
  const thisMonthTotal = sum(
    credits.filter((entry) => monthKey(entry.createdAt) === thisMonth),
  );
  const lastMonthTotal = sum(
    credits.filter((entry) => monthKey(entry.createdAt) === lastMonth),
  );

  return (
    <ThemedView>
      <ThemedView
        style={[
          styles.summaryCard,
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
        <ThemedText
          type="xSmallSemiBold"
          style={[styles.totalLabel, { color: theme.textSecondary }]}
        >
          TOTAL EARNINGS
        </ThemedText>
        <ThemedText style={[styles.totalAmount, { color: theme.primary }]}>
          {formatKobo(allTime)}
        </ThemedText>
        <Line
          strokeWidth={1}
          strokeColor={theme.hairline}
          style={{ marginVertical: 16 }}
        />
        <ThemedView style={styles.statsRow}>
          <StatColumn label="This Month" amount={formatKobo(thisMonthTotal)} />
          <StatColumn label="Last Month" amount={formatKobo(lastMonthTotal)} />
          <StatColumn label="All Time" amount={formatKobo(allTime)} />
        </ThemedView>
      </ThemedView>

      <Spacer height={16} />
      <ThemedText
        style={{
          fontFamily: Fonts.inter.semiBold,
          fontSize: 16,
          paddingHorizontal: 20,
        }}
      >
        Earning History
      </ThemedText>
      <Spacer height={12} />
      <ThemedView style={styles.historyList}>
        {loading ? <ActivityIndicator color={theme.primary} /> : null}
        {!loading && credits.length === 0 ? (
          <ThemedText style={{ color: theme.textSecondary }}>
            Welfare reimbursements will show up here.
          </ThemedText>
        ) : null}
        {credits.map((entry, index) => (
          <EarningHistoryCard
            key={`${entry.reference ?? "credit"}-${entry.createdAt ?? "na"}-${index}`}
            title={entry.label}
            subtitle={entry.status}
            date={
              entry.createdAt ? new Date(entry.createdAt).toLocaleString() : ""
            }
            amount={entry.amountKobo / 100}
          />
        ))}
      </ThemedView>
    </ThemedView>
  );
};

function StatColumn({ label, amount }: { label: string; amount: string }) {
  const theme = useTheme();
  return (
    <ThemedView style={styles.statColumn}>
      <ThemedText type="xSmall" style={{ color: theme.textSecondary, fontSize: 12 }}>
        {label}
      </ThemedText>
      <ThemedText style={{ fontFamily: Fonts.inter.bold, fontSize: 14 }}>
        {amount}
      </ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  summaryCard: {
    marginHorizontal: 20,
    padding: 16,
    borderRadius: 10,
    backgroundColor: "#ffffff",
    elevation: 4,
  },
  totalLabel: {
    textTransform: "uppercase",
    marginBottom: 4,
    fontSize: 13,
    fontFamily: Fonts.inter.semiBold,
  },
  totalAmount: {
    fontFamily: Fonts.inter.bold,
    fontSize: 28,
  },
  statsRow: {
    flexDirection: "row",
    width: "100%",
  },
  statColumn: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },
  historyList: {
    gap: 10,
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
});
