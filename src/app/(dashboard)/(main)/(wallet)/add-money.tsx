import { Button } from "@/components/button";
import { Header } from "@/components/header";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { AmountChip } from "@/components/ui/wallet/amount-chip";
import { WalletAmountCard } from "@/components/ui/wallet/wallet-amount-card";
import { Fonts } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { useWallet } from "@/hooks/use-wallet";
import { formatNaira, parseAmountInput } from "@/utils/currency";
import { shadowStyle } from "@/utils/shadow";
import {
  koboToNaira,
  nairaToKobo,
  parseWalletTopupSession,
  pickPaystackReference,
} from "@/utils/wallet";
import { MIN_WALLET_TOPUP_KOBO } from "../../../../../types/wallet";
import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";
import { router } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, TextInput } from "react-native";
import Toast from "react-native-toast-message";
import { $api } from "../../../../../services/api-client";
import { getErrorMessage } from "../../../../../utils/lib";

const QUICK_AMOUNTS = [500, 1_000, 2_000, 5_000, 10_000];

export default function AddMoney() {
  const theme = useTheme();
  const { wallet } = useWallet();
  const [amount, setAmount] = useState(1_000);
  const [busy, setBusy] = useState(false);

  const handleConfirm = async () => {
    const amountKobo = nairaToKobo(amount);
    if (amountKobo < MIN_WALLET_TOPUP_KOBO) {
      Toast.show({ type: "error", text1: "Minimum top-up is ₦100" });
      return;
    }
    try {
      setBusy(true);
      const callbackUrl = Linking.createURL("wallet");
      const started = await $api.wallet.startTopup({ amountKobo, callbackUrl });
      const session = parseWalletTopupSession(started);
      if (!session?.authorizationUrl) {
        throw new Error("Payment link was missing. Try again.");
      }
      const result = await WebBrowser.openAuthSessionAsync(
        session.authorizationUrl,
        callbackUrl,
      );
      const redirected =
        result.type === "success" ? pickPaystackReference(result.url) : null;
      const reference = redirected ?? session.reference;
      const verified = await $api.wallet.verifyTopup(reference);
      Toast.show({
        type: "success",
        text1: verified.message || "Wallet funded",
      });
      router.replace({
        pathname: "/add-money-success",
        params: { amount: String(amount), method: "paystack" },
      });
    } catch (error) {
      Toast.show({
        type: "error",
        text1: getErrorMessage(error, "Could not complete wallet top-up"),
      });
      router.replace({
        pathname: "/add-money-failed",
        params: { amount: String(amount), method: "paystack" },
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <ThemedView safe style={styles.container}>
      <Header title="Add Money" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <WalletAmountCard
          label="Current Wallet Balance"
          amount={koboToNaira(wallet.availableKobo)}
        />

        <ThemedView
          style={[
            styles.amountCard,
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
          <ThemedText type="xSmall" style={{ color: theme.textSecondary }}>
            Enter Amount
          </ThemedText>
          <TextInput
            value={formatNaira(amount)}
            onChangeText={(value) => setAmount(parseAmountInput(value))}
            keyboardType="number-pad"
            style={[styles.amountInput, { color: theme.text }]}
            selectionColor={theme.primary}
          />
          <ThemedView style={styles.chipsRow}>
            {QUICK_AMOUNTS.map((chipAmount) => (
              <AmountChip
                key={chipAmount}
                amount={chipAmount}
                selected={amount === chipAmount}
                onPress={() => setAmount(chipAmount)}
              />
            ))}
          </ThemedView>
        </ThemedView>
        <ThemedText style={{ color: theme.textSecondary, fontSize: 13 }}>
          You will complete payment securely with Paystack.
        </ThemedText>
      </ScrollView>

      <ThemedView style={styles.footer}>
        <Button
          size="large"
          loading={busy}
          onPress={() => void handleConfirm()}
          disabled={amount <= 0 || busy}
        >
          Pay {formatNaira(amount)} with Paystack
        </Button>
      </ThemedView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { gap: 20, paddingBottom: 16 },
  amountCard: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 16,
    gap: 8,
    elevation: 2,
  },
  amountInput: {
    fontFamily: Fonts.inter.bold,
    fontSize: 28,
    lineHeight: 36,
    paddingVertical: 4,
  },
  chipsRow: { flexDirection: "row", gap: 8, marginTop: 8, flexWrap: "wrap" },
  footer: { paddingTop: 8, paddingBottom: 8 },
});
