import { useCallback, useEffect, useState } from "react";
import Toast from "react-native-toast-message";
import { $api } from "../../services/api-client";
import { EMPTY_WALLET_SUMMARY, type WalletSummary } from "../../types/wallet";
import { parseWalletSummary } from "../utils/wallet";
import { getErrorMessage } from "../../utils/lib";

export function useWallet() {
  const [wallet, setWallet] = useState<WalletSummary>(EMPTY_WALLET_SUMMARY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      const res = await $api.wallet.summary();
      setError(null);
      setWallet(parseWalletSummary(res));
    } catch (err) {
      const message = getErrorMessage(err, "Could not load wallet");
      setError(message);
      Toast.show({ type: "error", text1: message });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void reload();
    }, 0);
    return () => clearTimeout(timer);
  }, [reload]);

  return { wallet, loading, error, reload, setWallet };
}
