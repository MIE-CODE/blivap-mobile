import { Button } from "@/components/button";
import { Header } from "@/components/header";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { AmountChip } from "@/components/ui/wallet/amount-chip";
import { BankAccountSelect } from "@/components/ui/wallet/bank-account-select";
import { WalletAmountCard } from "@/components/ui/wallet/wallet-amount-card";
import { Fonts } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { useWallet } from "@/hooks/use-wallet";
import { formatNaira, parseAmountInput } from "@/utils/currency";
import { openRoute } from "@/utils/open-route";
import { koboToNaira, parseWalletBankAccounts } from "@/utils/wallet";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, TextInput, View } from "react-native";
import { $api } from "../../../../../services/api-client";
import type { WalletBankAccount } from "../../../../../types/wallet";

const QUICK_AMOUNTS = [5_000, 10_000, 50_000, 100_000];

export default function Withdraw() {
  const theme = useTheme();
  const { wallet, loading } = useWallet();
  const [amount, setAmount] = useState(0);
  const [accounts, setAccounts] = useState<WalletBankAccount[]>([]);
  const [accountId, setAccountId] = useState<string | null>(null);

  useEffect(() => {
    void $api.wallet.listBankAccounts().then((res) => {
      const rows = parseWalletBankAccounts(res);
      setAccounts(rows);
      const primary = rows.find((row) => row.isPrimary) ?? rows[0];
      setAccountId(primary?.id ?? null);
    });
  }, []);

  const selected = accounts.find((row) => row.id === accountId) ?? accounts[0];
  const displayAmount = amount > 0 ? formatNaira(amount) : "₦ 0.00";

  const handleConfirm = () => {
    if (amount <= 0) return;
    if (!selected) {
      openRoute("/settings/bank-details");
      return;
    }
    openRoute({
      pathname: "/withdraw-confirm",
      params: { amount: String(amount), bankAccountId: selected.id },
    });
  };

  return (
    <ThemedView safe style={styles.container}>
      <Header title="Withdraw" titleStyle={{ color: theme.primary }} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <WalletAmountCard
          label="Current Wallet Balance"
          amount={loading ? 0 : koboToNaira(wallet.availableKobo)}
        />
        {loading ? (
          <ThemedText style={{ color: theme.textSecondary }}>
            Loading wallet balance…
          </ThemedText>
        ) : null}

        <ThemedView style={styles.section}>
          <ThemedText style={[styles.sectionLabel, { color: theme.textSecondary }]}>
            Enter Amount
          </ThemedText>
          <View
            style={[
              styles.amountInputWrap,
              { borderColor: theme.primary, backgroundColor: theme.card },
            ]}
          >
            <TextInput
              value={displayAmount}
              onChangeText={(value) => setAmount(parseAmountInput(value))}
              keyboardType="number-pad"
              style={[styles.amountInput, { color: theme.primary }]}
              selectionColor={theme.primary}
              placeholder="₦ 0.00"
              placeholderTextColor={theme.primary}
            />
          </View>
        </ThemedView>

        <ThemedView style={styles.section}>
          <ThemedText style={[styles.sectionLabel, { color: theme.textSecondary }]}>
            Quick Select
          </ThemedText>
          <View style={styles.chipsGrid}>
            {QUICK_AMOUNTS.map((chipAmount) => (
              <View key={chipAmount} style={styles.chipCell}>
                <AmountChip
                  amount={chipAmount}
                  selected={amount === chipAmount}
                  variant="outline"
                  onPress={() => setAmount(chipAmount)}
                />
              </View>
            ))}
          </View>
        </ThemedView>

        <ThemedView style={styles.section}>
          <ThemedText style={[styles.sectionLabel, { color: theme.textSecondary }]}>
            Destination Bank Account
          </ThemedText>
          {selected ? (
            <BankAccountSelect
              account={{
                bankName: selected.bankName,
                accountName: selected.accountName,
                accountNumber: selected.accountNumber,
              }}
              onPress={() => openRoute("/settings/bank-details")}
            />
          ) : (
            <Pressable onPress={() => openRoute("/settings/bank-details")}>
              <ThemedText style={{ color: theme.primary }}>
                Add a bank account to withdraw
              </ThemedText>
            </Pressable>
          )}
        </ThemedView>
      </ScrollView>

      <ThemedView style={styles.footer}>
        <Button size="large" onPress={handleConfirm} disabled={amount <= 0}>
          Confirm Withdrawal
        </Button>
      </ThemedView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { gap: 20, paddingBottom: 16 },
  section: { gap: 10 },
  sectionLabel: { fontFamily: Fonts.inter.semiBold, fontSize: 14 },
  amountInputWrap: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: "#ffffff",
  },
  amountInput: {
    fontFamily: Fonts.inter.semiBold,
    fontSize: 18,
    padding: 0,
  },
  chipsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  chipCell: { width: "47%" },
  footer: { paddingTop: 8, paddingBottom: 8 },
});
