import { Header } from "@/components/header";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Fonts } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { useWallet } from "@/hooks/use-wallet";
import { formatKobo } from "@/utils/welfare";
import { ActivityIndicator, FlatList, Share, StyleSheet } from "react-native";

export default function WalletHistory() {
  const theme = useTheme();
  const { wallet, loading, reload } = useWallet();

  return (
    <ThemedView safe style={styles.container}>
      <Header title="Wallet history" />
      {loading ? <ActivityIndicator color={theme.primary} /> : null}
      <FlatList
        data={wallet.entries}
        keyExtractor={(item, index) =>
          `${item.reference ?? "entry"}-${item.createdAt ?? "na"}-${index}`
        }
        onRefresh={() => void reload()}
        refreshing={loading}
        contentContainerStyle={{ gap: 10, paddingBottom: 24 }}
        ListEmptyComponent={
          !loading ? (
            <ThemedText style={{ color: theme.textSecondary }}>
              No wallet activity yet.
            </ThemedText>
          ) : null
        }
        renderItem={({ item }) => (
          <ThemedView
            style={[
              styles.row,
              { backgroundColor: theme.card, borderColor: theme.hairline },
            ]}
            onTouchEnd={() =>
              void Share.share({
                message: `${item.label}\n${item.direction === "credit" ? "+" : "-"}${formatKobo(item.amountKobo)}\n${item.reference ?? ""}\n${item.createdAt ?? ""}`,
              })
            }
          >
            <ThemedView style={{ flex: 1, backgroundColor: "transparent" }}>
              <ThemedText style={styles.label}>{item.label}</ThemedText>
              <ThemedText type="xSmall" style={{ color: theme.textSecondary }}>
                {item.status}
                {item.createdAt
                  ? ` · ${new Date(item.createdAt).toLocaleString()}`
                  : ""}
              </ThemedText>
            </ThemedView>
            <ThemedText
              style={{
                fontFamily: Fonts.inter.semiBold,
                color:
                  item.direction === "credit"
                    ? theme.status.success
                    : theme.primary,
              }}
            >
              {item.direction === "credit" ? "+" : "-"}
              {formatKobo(item.amountKobo)}
            </ThemedText>
          </ThemedView>
        )}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
  },
  label: { fontFamily: Fonts.inter.semiBold, fontSize: 14 },
});
