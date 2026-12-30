import { Header } from "@/components/header";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Fonts } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { ReactNode } from "react";
import { ScrollView, StyleSheet } from "react-native";

export function ContentScreen({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <ThemedView safe style={styles.screen}>
      <Header title={title} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {children}
      </ScrollView>
    </ThemedView>
  );
}

export function ContentSection({
  title,
  body,
}: {
  title: string;
  body: string;
}) {
  const theme = useTheme();
  return (
    <ThemedView
      style={[
        styles.section,
        { backgroundColor: theme.card, borderColor: theme.hairline },
      ]}
    >
      <ThemedText style={styles.heading}>{title}</ThemedText>
      <ThemedText style={{ color: theme.textSecondary, lineHeight: 20 }}>
        {body}
      </ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { gap: 12, paddingBottom: 32 },
  section: { borderWidth: 1, borderRadius: 14, padding: 14, gap: 8 },
  heading: { fontFamily: Fonts.inter.semiBold, fontSize: 16 },
});
