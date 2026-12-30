import { Header } from "@/components/header";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Fonts } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { parseNewsItems, type NewsItem } from "../../../services/news.service";
import * as WebBrowser from "expo-web-browser";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
} from "react-native";
import Toast from "react-native-toast-message";
import { $api } from "../../../services/api-client";
import { getErrorMessage } from "../../../utils/lib";

export default function NewsScreen() {
  const theme = useTheme();
  const [items, setItems] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void $api.news
      .list({ category: "health" })
      .then((res) => setItems(parseNewsItems(res)))
      .catch((error) =>
        Toast.show({
          type: "error",
          text1: getErrorMessage(error, "Could not load news"),
        }),
      )
      .finally(() => setLoading(false));
  }, []);

  return (
    <ThemedView safe style={{ flex: 1 }}>
      <Header title="News" />
      {loading ? <ActivityIndicator color={theme.primary} /> : null}
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ gap: 10, paddingBottom: 24 }}
        ListEmptyComponent={
          !loading ? (
            <ThemedText style={{ color: theme.textSecondary }}>
              No stories right now.
            </ThemedText>
          ) : null
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => void WebBrowser.openBrowserAsync(item.url)}
            style={[
              styles.card,
              { backgroundColor: theme.card, borderColor: theme.hairline },
            ]}
          >
            <ThemedText style={styles.title}>{item.title}</ThemedText>
            <ThemedText
              numberOfLines={3}
              style={{ color: theme.textSecondary, lineHeight: 20 }}
            >
              {item.description}
            </ThemedText>
            <ThemedText type="xSmall" style={{ color: theme.primary }}>
              {item.source}
            </ThemedText>
          </Pressable>
        )}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: 14, padding: 14, gap: 8 },
  title: { fontFamily: Fonts.inter.semiBold, fontSize: 16 },
});
