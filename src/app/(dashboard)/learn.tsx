import { ContentScreen } from "@/components/ui/content/content-screen";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { LEARN_PAGES } from "@/constants/learn";
import { Fonts } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { openRoute } from "@/utils/open-route";
import { Pressable, StyleSheet } from "react-native";

export default function LearnScreen() {
  const theme = useTheme();
  return (
    <ContentScreen title="Learn">
      {LEARN_PAGES.map((page) => (
        <Pressable
          key={page.slug}
          onPress={() =>
            openRoute({ pathname: "/learn/[slug]", params: { slug: page.slug } })
          }
        >
          <ThemedView
            style={[
              styles.row,
              { backgroundColor: theme.card, borderColor: theme.hairline },
            ]}
          >
            <ThemedText style={styles.title}>{page.title}</ThemedText>
            <ThemedText style={{ color: theme.textSecondary }} numberOfLines={2}>
              {page.intro}
            </ThemedText>
          </ThemedView>
        </Pressable>
      ))}
    </ContentScreen>
  );
}

const styles = StyleSheet.create({
  row: { borderWidth: 1, borderRadius: 14, padding: 14, gap: 6 },
  title: { fontFamily: Fonts.inter.semiBold, fontSize: 16 },
});
