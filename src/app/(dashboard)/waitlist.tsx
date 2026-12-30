import { Button } from "@/components/button";
import { Header } from "@/components/header";
import { ThemedInput } from "@/components/themed-input";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useTheme } from "@/hooks/use-theme";
import { useState } from "react";
import { Pressable, StyleSheet } from "react-native";
import Toast from "react-native-toast-message";
import { $api } from "../../../services/api-client";
import { getErrorMessage } from "../../../utils/lib";
import { useAppSelector } from "../../../stores/hooks";

const STORES = [
  { id: "ios" as const, label: "App Store" },
  { id: "android" as const, label: "Google Play" },
  { id: "both" as const, label: "Both" },
];

export default function WaitlistScreen() {
  const theme = useTheme();
  const user = useAppSelector((s) => s.auth.user);
  const [email, setEmail] = useState(user?.email ?? "");
  const [store, setStore] = useState<(typeof STORES)[number]["id"]>("both");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!email.includes("@")) {
      Toast.show({ type: "error", text1: "Enter a valid email" });
      return;
    }
    try {
      setBusy(true);
      await $api.public.joinWaitlist({
        email: email.trim().toLowerCase(),
        store,
        source: "mobile",
      });
      Toast.show({ type: "success", text1: "You're on the waitlist" });
    } catch (error) {
      Toast.show({
        type: "error",
        text1: getErrorMessage(error, "Could not join the waitlist"),
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <ThemedView safe style={styles.screen}>
      <Header title="Waitlist" />
      <ThemedText style={{ color: theme.textSecondary }}>
        Get notified when the App Store and Google Play listings are live.
      </ThemedText>
      <ThemedInput
        label="Email"
        value={email}
        onChangeText={setEmail}
        placeholder="you@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <ThemedView style={styles.stores}>
        {STORES.map((item) => (
          <Pressable
            key={item.id}
            onPress={() => setStore(item.id)}
            style={[
              styles.chip,
              {
                borderColor: store === item.id ? theme.primary : theme.hairline,
                backgroundColor: store === item.id ? theme.tint : theme.card,
              },
            ]}
          >
            <ThemedText>{item.label}</ThemedText>
          </Pressable>
        ))}
      </ThemedView>
      <Button size="large" loading={busy} onPress={() => void submit()}>
        Join waitlist
      </Button>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, gap: 16 },
  stores: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  chip: { borderWidth: 1, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8 },
});
