import { Header } from "@/components/header";
import { Spacer } from "@/components/spacer";
import { Skeleton } from "@/components/themed-skeleton";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import {
  NotificationCard,
  NotificationCardSkeleton,
  NotificationIconType,
} from "@/components/ui/notifications/notification-card";
import { Fonts } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { hasMorePages, listFromResponse } from "@/utils/api-lists";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  SectionList,
  StyleSheet,
} from "react-native";
import Toast from "react-native-toast-message";
import { $api } from "../../../services/api-client";
import { InAppNotification } from "../../../types/notification";
import { getErrorMessage } from "../../../utils/lib";

const PAGE_SIZE = 30;

function iconFor(type: string, title: string): NotificationIconType {
  const kind = `${type} ${title}`.toLowerCase();

  if (kind.includes("wallet")) return "wallet";
  if (kind.includes("thank")) return "thanks";
  if (kind.includes("welcome")) return "welcome";
  if (kind.includes("hello") || type.includes("direct_message")) {
    return "message";
  }
  if (
    type.includes("verification_rejected") ||
    type.includes("activation_rejected") ||
    kind.includes("unsuccess") ||
    kind.includes("mismatch")
  ) {
    return "referral";
  }
  if (
    type.includes("verification_approved") ||
    type.includes("donor_approved")
  ) {
    return "reward";
  }
  if (type.includes("donor_matched")) return "matched";
  if (type.includes("reminder")) return "reminder";
  if (
    type.includes("rejected") ||
    type.includes("cancelled") ||
    type.includes("expired") ||
    type.includes("abandoned") ||
    type.includes("terminated")
  ) {
    return "warning";
  }
  if (type.includes("meetup")) return "meetup";
  if (type.includes("booking") || type.includes("appointment"))
    return "calendar";
  if (type.includes("broadcast")) return "announcement";
  return "announcement";
}

function meetupCode(item: InAppNotification) {
  const raw = item.data?.myMeetupCode ?? item.data?.meetingCode;
  return typeof raw === "string" ? raw.trim() : undefined;
}

function formatTimestamp(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function isToday(iso: string) {
  const date = new Date(iso);
  const now = new Date();
  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  );
}

function notificationsFromResponse(body: unknown): InAppNotification[] {
  return listFromResponse(body) as InAppNotification[];
}

function visibleNotifications(rows: InAppNotification[]) {
  const seen = new Set<string>();
  return rows.filter((item) => {
    if (item.isDeleted === true || seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}

export default function Notification() {
  const theme = useTheme();
  const [items, setItems] = useState<InAppNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const skipRef = useRef(0);
  const loadingMoreRef = useRef(false);
  const hasNextPageRef = useRef(false);

  const applyPage = useCallback(
    (batch: InAppNotification[], append: boolean, response: unknown) => {
      setItems((current) =>
        visibleNotifications(append ? [...current, ...batch] : batch),
      );
      skipRef.current = append ? skipRef.current + batch.length : batch.length;
      const more = hasMorePages(response, batch.length, PAGE_SIZE);
      hasNextPageRef.current = more;
    },
    [],
  );

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const res = await $api.notifications.list({ skip: 0, limit: PAGE_SIZE });
      applyPage(notificationsFromResponse(res), false, res);
    } catch (error) {
      Toast.show({
        type: "error",
        text1: getErrorMessage(error, "Could not load notifications"),
      });
    } finally {
      setLoading(false);
    }
  }, [applyPage]);

  const loadMore = useCallback(async () => {
    if (loading || loadingMoreRef.current || !hasNextPageRef.current) return;
    loadingMoreRef.current = true;
    setLoadingMore(true);
    try {
      const res = await $api.notifications.list({
        skip: skipRef.current,
        limit: PAGE_SIZE,
      });
      applyPage(notificationsFromResponse(res), true, res);
    } catch (error) {
      Toast.show({
        type: "error",
        text1: getErrorMessage(error, "Could not load more notifications"),
      });
    } finally {
      loadingMoreRef.current = false;
      setLoadingMore(false);
    }
  }, [applyPage, loading]);

  useEffect(() => {
    let cancelled = false;

    void $api.notifications
      .list({ skip: 0, limit: PAGE_SIZE })
      .then((res) => {
        if (cancelled) return;
        applyPage(notificationsFromResponse(res), false, res);
      })
      .catch((error) => {
        if (cancelled) return;
        Toast.show({
          type: "error",
          text1: getErrorMessage(error, "Could not load notifications"),
        });
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [applyPage]);

  const markRead = async (id: string) => {
    setItems((current) =>
      current.map((item) =>
        item.id === id
          ? { ...item, readAt: item.readAt ?? new Date().toISOString() }
          : item,
      ),
    );
    try {
      await $api.notifications.markRead(id);
    } catch (error) {
      Toast.show({
        type: "error",
        text1: getErrorMessage(error, "Could not mark notification as read"),
      });
      void load();
    }
  };

  const markAllRead = async () => {
    setItems((current) =>
      current.map((item) => ({
        ...item,
        readAt: item.readAt ?? new Date().toISOString(),
      })),
    );
    try {
      await $api.notifications.markAllRead();
    } catch (error) {
      Toast.show({
        type: "error",
        text1: getErrorMessage(error, "Could not mark notifications as read"),
      });
      void load();
    }
  };

  const today = items.filter((item) => isToday(item.createdAt));
  const earlier = items.filter((item) => !isToday(item.createdAt));
  const sections = [
    { label: "TODAY", data: today },
    { label: "EARLIER", data: earlier },
  ].filter((section) => section.data.length > 0);
  const hasUnread = items.some((item) => !item.readAt);

  return (
    <ThemedView safe style={styles.container}>
      <Header title="Notifications" titleStyle={{ color: theme.primary }} />
      <Spacer height={20} />

      {loading ? (
        <ThemedView style={styles.sectionItems}>
          <Skeleton width={72} height={12} />
          {[...Array(10)].map((_, i) => (
            <NotificationCardSkeleton key={i} />
          ))}
        </ThemedView>
      ) : (
        <SectionList
          style={styles.list}
          sections={sections}
          keyExtractor={(item) => item.id}
          stickySectionHeadersEnabled={false}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          onEndReached={() => void loadMore()}
          onEndReachedThreshold={0.4}
          ItemSeparatorComponent={() => <Spacer height={10} />}
          SectionSeparatorComponent={() => <Spacer height={8} />}
          ListEmptyComponent={
            <ThemedText style={[styles.empty, { color: theme.textSecondary }]}>
              No notifications yet.
            </ThemedText>
          }
          ListFooterComponent={
            loadingMore ? (
              <ActivityIndicator
                color={theme.primary}
                style={styles.footerSpinner}
              />
            ) : null
          }
          renderSectionHeader={({ section }) => (
            <ThemedView style={styles.sectionHeader}>
              <ThemedText
                style={[styles.sectionLabel, { color: theme.textSecondary }]}
              >
                {section.label}
              </ThemedText>
              {section.label === "TODAY" && hasUnread ? (
                <Pressable onPress={() => void markAllRead()} hitSlop={8}>
                  <ThemedText
                    style={{
                      color: theme.primary,
                      fontFamily: Fonts.inter.semiBold,
                    }}
                  >
                    Read
                  </ThemedText>
                </Pressable>
              ) : null}
            </ThemedView>
          )}
          renderItem={({ item }) => (
            <NotificationCard
              title={item.title}
              body={item.body}
              timestamp={formatTimestamp(item.createdAt)}
              unread={!item.readAt}
              iconType={iconFor(item.type, item.title)}
              code={meetupCode(item)}
              onPress={() => {
                if (!item.readAt) void markRead(item.id);
              }}
            />
          )}
        />
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  list: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 24,
    flexGrow: 1,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  sectionLabel: {
    fontFamily: Fonts.inter.semiBold,
    fontSize: 12,
    letterSpacing: 0.6,
  },
  sectionItems: {
    gap: 10,
  },
  empty: {
    textAlign: "center",
    marginTop: 40,
    fontFamily: Fonts.inter.regular,
  },
  footerSpinner: {
    marginVertical: 16,
  },
});
