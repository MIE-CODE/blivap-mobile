import { Button } from "@/components/button";
import CodeInput from "@/components/code-input";
import { Header } from "@/components/header";
import { Line } from "@/components/themed-line";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Colors, Fonts } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { formatNaira } from "@/utils/currency";
import { shadowStyle } from "@/utils/shadow";
import { nairaToKobo, parseWalletBankAccounts, parseWalletPayout } from "@/utils/wallet";
import { Feather } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet } from "react-native";
import Toast from "react-native-toast-message";
import { $api } from "../../../../../services/api-client";
import type { WalletBankAccount, WalletPayout } from "../../../../../types/wallet";
import { getErrorMessage } from "../../../../../utils/lib";

export default function WithdrawConfirm() {
  const theme = useTheme();
  const { amount: amountParam, bankAccountId } = useLocalSearchParams<{
    amount?: string;
    bankAccountId?: string;
  }>();
  const amount = Number(amountParam) || 0;
  const formattedAmount = formatNaira(amount, true);
  const [account, setAccount] = useState<WalletBankAccount | null>(null);
  const [payout, setPayout] = useState<WalletPayout | null>(null);
  const [otp, setOtp] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void $api.wallet.listBankAccounts().then((res) => {
      const rows = parseWalletBankAccounts(res);
      setAccount(
        rows.find((row) => row.id === bankAccountId) ??
          rows.find((row) => row.isPrimary) ??
          rows[0] ??
          null,
      );
    });
  }, [bankAccountId]);

  const requestPayout = async () => {
    try {
      setBusy(true);
      const res = await $api.wallet.requestPayout({
        amountKobo: nairaToKobo(amount),
        bankAccountId: account?.id,
      });
      const parsed = parseWalletPayout(res);
      if (!parsed) throw new Error("Could not start withdrawal");
      setPayout(parsed);
      Toast.show({
        type: "success",
        text1: "Check your email for the withdrawal code",
      });
    } catch (error) {
      Toast.show({
        type: "error",
        text1: getErrorMessage(error, "Could not start withdrawal"),
      });
    } finally {
      setBusy(false);
    }
  };

  const confirmPayout = async () => {
    if (!payout || otp.length < 4) return;
    try {
      setBusy(true);
      await $api.wallet.confirmPayout(payout.id, otp);
      router.replace({
        pathname: "/withdraw-success",
        params: { amount: String(amount), reference: payout.reference },
      });
    } catch (error) {
      Toast.show({
        type: "error",
        text1: getErrorMessage(error, "Could not confirm withdrawal"),
      });
      router.replace({
        pathname: "/withdraw-failed",
        params: { amount: String(amount) },
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <ThemedView safe style={styles.container}>
      <Header
        title={payout ? "Enter code" : "Confirm Withdrawal"}
        titleStyle={{ color: theme.primary }}
      />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <ThemedView
          style={[
            styles.summaryCard,
            { backgroundColor: theme.card, borderColor: theme.primary },
          ]}
        >
          <ThemedText style={[styles.summaryAmount, { color: theme.primary }]}>
            {formattedAmount}
          </ThemedText>
          <ThemedText style={[styles.summaryLabel, { color: theme.textSecondary }]}>
            Total Withdrawal Amount
          </ThemedText>
          <ThemedText style={[styles.summaryMeta, { color: theme.textSecondary }]}>
            To: {account ? `${account.bankName} • ${account.accountName}` : "Saved bank account"}
          </ThemedText>
        </ThemedView>

        {!payout ? (
          <ThemedView
            style={[
              styles.detailsCard,
              {
                backgroundColor: theme.card,
                ...shadowStyle({
                  color: theme.shadow,
                  offsetY: 1,
                  opacity: 0.06,
                  radius: 4,
                }),
              },
            ]}
          >
            <ThemedText style={styles.detailsTitle}>Transaction Details</ThemedText>
            <DetailRow label="Amount" value={formattedAmount} />
            <DetailRow
              label="Destination"
              value={
                account
                  ? `${account.bankName} • ****${account.accountNumber.slice(-4)}`
                  : "—"
              }
              icon={<Feather name="home" size={14} color={theme.primary} />}
            />
            <Line strokeWidth={1} strokeColor={Colors.gray[5]} />
            <DetailRow
              label="Total Debit"
              value={formattedAmount}
              valueColor={theme.primary}
              bold
            />
          </ThemedView>
        ) : (
          <ThemedView style={{ gap: 12 }}>
            <ThemedText>
              Enter the 6-digit code sent to your email to confirm this payout.
            </ThemedText>
            <CodeInput value={otp} onCodeChange={setOtp} inputCount={6} />
            <Pressable
              onPress={() =>
                void $api.wallet.resendPayoutOtp(payout.id).then(() =>
                  Toast.show({ type: "success", text1: "Code resent" }),
                )
              }
            >
              <ThemedText style={{ color: theme.primary }}>Resend code</ThemedText>
            </Pressable>
          </ThemedView>
        )}
      </ScrollView>

      <ThemedView style={styles.footer}>
        <Button
          size="large"
          loading={busy}
          onPress={() => void (payout ? confirmPayout() : requestPayout())}
        >
          {payout ? "Confirm withdrawal" : "Withdraw Now"}
        </Button>
        <Pressable onPress={() => router.back()}>
          <ThemedText style={[styles.cancelLink, { color: theme.textSecondary }]}>
            Cancel
          </ThemedText>
        </Pressable>
      </ThemedView>
    </ThemedView>
  );
}

function DetailRow({
  label,
  value,
  valueColor,
  icon,
  bold,
}: {
  label: string;
  value: string;
  valueColor?: string;
  icon?: React.ReactNode;
  bold?: boolean;
}) {
  const theme = useTheme();
  return (
    <ThemedView style={styles.detailRow}>
      <ThemedText style={[styles.detailLabel, { color: theme.textSecondary }]}>
        {label}
      </ThemedText>
      <ThemedView style={styles.detailValueWrap}>
        {icon}
        <ThemedText
          style={[
            bold ? styles.detailValueBold : styles.detailValue,
            { color: valueColor ?? theme.text },
          ]}
        >
          {value}
        </ThemedText>
      </ThemedView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { gap: 16, paddingBottom: 16 },
  summaryCard: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    borderWidth: 1,
    padding: 20,
    alignItems: "center",
    gap: 6,
  },
  summaryAmount: { fontFamily: Fonts.inter.bold, fontSize: 28, lineHeight: 36 },
  summaryLabel: { fontFamily: Fonts.inter.regular, fontSize: 13 },
  summaryMeta: { fontFamily: Fonts.inter.regular, fontSize: 12, textAlign: "center" },
  detailsCard: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 16,
    gap: 12,
    elevation: 2,
  },
  detailsTitle: { fontFamily: Fonts.inter.semiBold, fontSize: 15 },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  detailLabel: { fontFamily: Fonts.inter.regular, fontSize: 13 },
  detailValueWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flexShrink: 1,
  },
  detailValue: { fontFamily: Fonts.inter.semiBold, fontSize: 13, textAlign: "right" },
  detailValueBold: { fontFamily: Fonts.inter.bold, fontSize: 15, textAlign: "right" },
  footer: { gap: 12, paddingTop: 8, paddingBottom: 8 },
  cancelLink: {
    textAlign: "center",
    fontFamily: Fonts.inter.medium,
    fontSize: 14,
    textDecorationLine: "underline",
  },
});
