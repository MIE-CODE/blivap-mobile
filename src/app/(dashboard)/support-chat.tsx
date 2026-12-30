import { Button } from "@/components/button";
import { Header } from "@/components/header";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Fonts } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import type {
  SupportChatMessage,
  SupportConversation,
} from "@/utils/support";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
} from "react-native";
import Toast from "react-native-toast-message";
import { $api } from "../../../services/api-client";
import { getErrorMessage } from "../../../utils/lib";

export default function SupportChatScreen() {
  const theme = useTheme();
  const listRef = useRef<ScrollView>(null);
  const [conversation, setConversation] = useState<SupportConversation | null>(
    null,
  );
  const [messages, setMessages] = useState<SupportChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      setLoading(true);
      const existing = await $api.support.conversations({ page: 1, limit: 1 });
      const current = existing[0] ?? (await $api.support.createConversation());
      setConversation(current);
      const history = await $api.support.messages(current.id);
      setMessages(history);
    } catch (err) {
      const message = getErrorMessage(err, "Could not open support chat");
      setError(message);
      Toast.show({
        type: "error",
        text1: message,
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

  const send = async (text = draft) => {
    const content = text.trim();
    if (!content || !conversation) return;
    try {
      setSending(true);
      setDraft("");
      const turn = await $api.support.sendMessage(conversation.id, content);
      setConversation(turn.state);
      const history = await $api.support.messages(conversation.id);
      setMessages(history);
    } catch (error) {
      Toast.show({
        type: "error",
        text1: getErrorMessage(error, "Could not send that message"),
      });
    } finally {
      setSending(false);
    }
  };

  const choices = conversation?.pendingClarification?.options ?? [];

  return (
    <ThemedView safe style={styles.screen}>
      <Header title="Support chat" />
      {loading ? <ActivityIndicator color={theme.primary} /> : null}
      {error && !loading ? (
        <ThemedView style={{ gap: 12, paddingHorizontal: 4, paddingBottom: 12 }}>
          <ThemedText>{error}</ThemedText>
          <Button
            onPress={() => {
              void load();
            }}
          >
            Try again
          </Button>
        </ThemedView>
      ) : null}
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          ref={listRef}
          contentContainerStyle={{ gap: 10, paddingBottom: 16 }}
          onContentSizeChange={() =>
            listRef.current?.scrollToEnd({ animated: true })
          }
        >
          {messages.map((message) => {
            const mine = message.senderType === "user";
            return (
              <ThemedView
                key={message.id}
                style={[
                  styles.bubble,
                  {
                    alignSelf: mine ? "flex-end" : "flex-start",
                    backgroundColor: mine ? theme.primary : theme.card,
                    borderColor: theme.hairline,
                  },
                ]}
              >
                <ThemedText style={{ color: mine ? "#fff" : theme.text }}>
                  {message.content}
                </ThemedText>
              </ThemedView>
            );
          })}
          {choices.map((choice) => (
            <Pressable
              key={choice}
              onPress={() => void send(choice)}
              style={[styles.choice, { borderColor: theme.primary }]}
            >
              <ThemedText style={{ color: theme.primary }}>{choice}</ThemedText>
            </Pressable>
          ))}
        </ScrollView>
        <ThemedView
          style={[
            styles.composer,
            { borderColor: theme.hairline, backgroundColor: theme.card },
          ]}
        >
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder="Ask support"
            placeholderTextColor={theme.textSecondary}
            style={[styles.input, { color: theme.text }]}
            editable={!sending}
          />
          <Button
            size="small"
            disabled={!draft.trim() || sending}
            loading={sending}
            onPress={() => void send()}
          >
            Send
          </Button>
        </ThemedView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  bubble: {
    maxWidth: "82%",
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  choice: {
    alignSelf: "flex-start",
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  composer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderRadius: 12,
    padding: 8,
  },
  input: { flex: 1, fontFamily: Fonts.inter.regular, minHeight: 40 },
});
