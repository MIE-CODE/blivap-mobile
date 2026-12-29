import { ThemedText } from "@/components/themed-text";
import { Fonts } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { shadowStyle } from "@/utils/shadow";
import { Feather } from "@expo/vector-icons";
import { Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Toast, {
  type ToastConfig,
  type ToastConfigParams,
} from "react-native-toast-message";

type ToastKind = "success" | "error" | "info";

const KIND_ICON: Record<ToastKind, keyof typeof Feather.glyphMap> = {
  success: "check",
  error: "x",
  info: "info",
};

function toastKind(type: string): ToastKind {
  if (type === "error" || type === "info" || type === "success") return type;
  return "info";
}

function AppToastCard({
  type,
  text1,
  text2,
  hide,
  onPress,
  text1Style,
  text2Style,
}: ToastConfigParams<unknown>) {
  const theme = useTheme();
  const kind = toastKind(type);
  const accent =
    kind === "success"
      ? theme.status.success
      : kind === "error"
        ? theme.status.danger
        : theme.primary;

  const dismiss = () => {
    onPress();
    hide();
  };

  return (
    <View style={styles.wrap}>
      <Pressable
        accessibilityRole="alert"
        onPress={dismiss}
        style={[
          styles.card,
          {
            backgroundColor: theme.card,
            borderColor: theme.hairline,
            ...shadowStyle({
              color: theme.shadow,
              offsetY: 4,
              opacity: 0.16,
              radius: 12,
            }),
          },
        ]}
      >
        <View style={[styles.icon, { backgroundColor: accent }]}>
          <Feather name={KIND_ICON[kind]} size={16} color="#FFFFFF" />
        </View>
        <View style={styles.copy}>
          {text1 ? (
            <ThemedText
              numberOfLines={2}
              style={[styles.title, text1Style]}
            >
              {text1}
            </ThemedText>
          ) : null}
          {text2 ? (
            <ThemedText
              numberOfLines={3}
              style={[styles.body, { color: theme.textSecondary }, text2Style]}
            >
              {text2}
            </ThemedText>
          ) : null}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Dismiss"
          hitSlop={8}
          onPress={() => hide()}
          style={styles.dismiss}
        >
          <Feather name="x" size={16} color={theme.textSecondary} />
        </Pressable>
      </Pressable>
    </View>
  );
}

export const toastConfig: ToastConfig = {
  success: (params) => <AppToastCard {...params} />,
  error: (params) => <AppToastCard {...params} />,
  info: (params) => <AppToastCard {...params} />,
};

export function AppToast() {
  const insets = useSafeAreaInsets();

  return (
    <Toast
      config={toastConfig}
      topOffset={Math.max(insets.top, 12) + 8}
      visibilityTime={3200}
    />
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: "100%",
    paddingHorizontal: 20,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: 56,
    paddingVertical: 12,
    paddingLeft: 12,
    paddingRight: 10,
    borderRadius: 12,
    borderWidth: 1,
    elevation: 6,
  },
  icon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  copy: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontFamily: Fonts.inter.semiBold,
    fontSize: 14,
    lineHeight: 20,
  },
  body: {
    fontFamily: Fonts.inter.regular,
    fontSize: 12,
    lineHeight: 18,
  },
  dismiss: {
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
});
