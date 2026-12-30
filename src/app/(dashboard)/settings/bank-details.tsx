import { Button } from "@/components/button";
import { Dropdown } from "@/components/dropdown";
import { ThemedInput } from "@/components/themed-input";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { SettingsScreenLayout } from "@/components/ui/settings/settings-screen-layout";
import { SettingsSectionLabel } from "@/components/ui/settings/settings-section-label";
import { Fonts } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import {
  parseBankResolveResult,
  parseWalletBankAccounts,
  parseWalletBanks,
} from "@/utils/wallet";
import { MAX_SAVED_BANK_ACCOUNTS } from "../../../../types/wallet";
import { Feather } from "@expo/vector-icons";
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Alert, Pressable, StyleSheet } from "react-native";
import Toast from "react-native-toast-message";
import { $api } from "../../../../services/api-client";
import type { WalletBank, WalletBankAccount } from "../../../../types/wallet";
import { getErrorMessage } from "../../../../utils/lib";

export default function BankDetails() {
  const theme = useTheme();
  const [accounts, setAccounts] = useState<WalletBankAccount[]>([]);
  const [banks, setBanks] = useState<WalletBank[]>([]);
  const [accountNumber, setAccountNumber] = useState("");
  const [bank, setBank] = useState<string | null>(null);
  const [resolvedName, setResolvedName] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const [accountRes, bankRes] = await Promise.all([
        $api.wallet.listBankAccounts(),
        $api.wallet.listBanks(),
      ]);
      setAccounts(parseWalletBankAccounts(accountRes));
      setBanks(parseWalletBanks(bankRes));
    } catch (error) {
      Toast.show({
        type: "error",
        text1: getErrorMessage(error, "Could not load bank details"),
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void load();
    }, 0);
    return () => clearTimeout(timer);
  }, [load]);

  const resolve = async () => {
    if (accountNumber.replace(/\D/g, "").length < 10) return;
    try {
      const res = await $api.wallet.resolveBankAccount({
        accountNumber: accountNumber.replace(/\D/g, ""),
        bank: bank ?? undefined,
      });
      const parsed = parseBankResolveResult(res);
      if (!parsed) throw new Error("Could not resolve that account");
      if ("matches" in parsed) {
        const first = parsed.matches[0];
        setResolvedName(first.accountName);
        setBank(first.bankName);
        return;
      }
      setResolvedName(parsed.accountName);
      setBank(parsed.bankName);
    } catch (error) {
      setResolvedName(null);
      Toast.show({
        type: "error",
        text1: getErrorMessage(error, "Could not resolve account"),
      });
    }
  };

  const save = async () => {
    if (accounts.length >= MAX_SAVED_BANK_ACCOUNTS) {
      Toast.show({ type: "error", text1: "You can save up to 3 bank accounts" });
      return;
    }
    try {
      setSaving(true);
      await $api.wallet.addBankAccount({
        accountNumber: accountNumber.replace(/\D/g, ""),
        bank: bank ?? undefined,
      });
      Toast.show({ type: "success", text1: "Bank account saved" });
      setAccountNumber("");
      setResolvedName(null);
      await load();
    } catch (error) {
      Toast.show({
        type: "error",
        text1: getErrorMessage(error, "Could not save bank account"),
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <SettingsScreenLayout
      title="Bank Details"
      footerLabel="Save account"
      onFooterPress={() => void save()}
      footerDisabled={saving || !resolvedName}
      footerLoading={saving}
    >
      {loading ? <ActivityIndicator color={theme.primary} /> : null}
      {accounts.map((account) => (
        <ThemedView
          key={account.id}
          style={[
            styles.card,
            { backgroundColor: theme.card, borderColor: theme.hairline },
          ]}
        >
          <ThemedView style={styles.row}>
            <ThemedView style={{ flex: 1, backgroundColor: "transparent" }}>
              <ThemedText style={styles.bankName}>{account.bankName}</ThemedText>
              <ThemedText style={{ color: theme.textSecondary }}>
                {account.accountName} · ****{account.accountNumber.slice(-4)}
              </ThemedText>
            </ThemedView>
            {account.isPrimary ? (
              <ThemedText style={{ color: theme.primary, fontSize: 11 }}>
                PRIMARY
              </ThemedText>
            ) : (
              <Pressable
                onPress={() =>
                  void $api.wallet.setPrimaryBankAccount(account.id).then(load)
                }
              >
                <ThemedText style={{ color: theme.primary }}>Make primary</ThemedText>
              </Pressable>
            )}
            <Pressable
              onPress={() =>
                Alert.alert("Remove account?", account.bankName, [
                  { text: "Cancel", style: "cancel" },
                  {
                    text: "Remove",
                    style: "destructive",
                    onPress: () =>
                      void $api.wallet.deleteBankAccount(account.id).then(load),
                  },
                ])
              }
            >
              <Feather name="trash-2" size={16} color={theme.primary} />
            </Pressable>
          </ThemedView>
        </ThemedView>
      ))}

      <SettingsSectionLabel title="Add a Nigerian bank account" />
      <ThemedInput
        label="Account Number"
        placeholder="0123456789"
        keyboardType="number-pad"
        value={accountNumber}
        onChangeText={(value) => {
          setAccountNumber(value.replace(/\D/g, "").slice(0, 10));
          setResolvedName(null);
        }}
      />
      <Dropdown
        label="Bank"
        placeholder="Select bank"
        options={banks.map((item) => ({ label: item.bank, value: item.bank }))}
        value={bank}
        onChange={setBank}
      />
      <Button variant="outline" onPress={() => void resolve()}>
        Resolve account name
      </Button>
      {resolvedName ? (
        <ThemedText>Account name: {resolvedName}</ThemedText>
      ) : null}
    </SettingsScreenLayout>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "transparent",
  },
  bankName: {
    fontFamily: Fonts.inter.semiBold,
    fontSize: 15,
  },
});
