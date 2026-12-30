import { Button } from "@/components/button";
import { Header } from "@/components/header";
import { ThemedInput } from "@/components/themed-input";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useTheme } from "@/hooks/use-theme";
import { useState } from "react";
import { ScrollView, StyleSheet, TextInput } from "react-native";
import Toast from "react-native-toast-message";
import { $api } from "../../../services/api-client";
import { getErrorMessage } from "../../../utils/lib";
import { useAppSelector } from "../../../stores/hooks";

export default function ContactScreen() {
  const theme = useTheme();
  const user = useAppSelector((s) => s.auth.user);
  const [name, setName] = useState(
    [user?.firstname, user?.lastname].filter(Boolean).join(" "),
  );
  const [email, setEmail] = useState(user?.email ?? "");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!name.trim() || !email.trim() || !message.trim()) {
      Toast.show({ type: "error", text1: "Fill in name, email, and message" });
      return;
    }
    try {
      setBusy(true);
      await $api.public.sendContact({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        message: message.trim(),
      });
      setMessage("");
      Toast.show({
        type: "success",
        text1: "Message sent",
        text2: "We usually reply within 24 hours on business days.",
      });
    } catch (error) {
      Toast.show({
        type: "error",
        text1: getErrorMessage(error, "Could not send your message"),
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <ThemedView safe style={styles.screen}>
      <Header title="Contact" />
      <ScrollView contentContainerStyle={styles.content}>
        <ThemedText style={{ color: theme.textSecondary }}>
          Reach out for donor support, partnership conversations, or platform
          questions. We usually reply within 24 hours on business days.
        </ThemedText>
        <ThemedInput
          label="Name"
          value={name}
          onChangeText={setName}
          placeholder="Your name"
        />
        <ThemedInput
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="you@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <ThemedText>Message</ThemedText>
        <TextInput
          value={message}
          onChangeText={setMessage}
          placeholder="How can we help?"
          placeholderTextColor={theme.textSecondary}
          multiline
          style={[
            styles.message,
            {
              color: theme.text,
              borderColor: theme.hairline,
              backgroundColor: theme.card,
            },
          ]}
        />
        <Button size="large" loading={busy} onPress={() => void submit()}>
          Send message
        </Button>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { gap: 14, paddingBottom: 32 },
  message: {
    minHeight: 120,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    textAlignVertical: "top",
  },
});
