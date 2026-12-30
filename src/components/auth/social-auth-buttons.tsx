import AppleIcon from "@/assets/icons/apple.svg";
import FacebookIcon from "@/assets/icons/facebook.svg";
import GoogleIcon from "@/assets/icons/google.svg";
import { ThemedView } from "@/components/themed-view";
import { useAuth } from "@/hooks/use-auth";
import { useTheme } from "@/hooks/use-theme";
import { Platform, Pressable, StyleSheet } from "react-native";
import Toast from "react-native-toast-message";

type SocialAuthButtonsProps = {
  disabled?: boolean;
  requireTerms?: boolean;
};

export function SocialAuthButtons({
  disabled = false,
  requireTerms = false,
}: SocialAuthButtonsProps) {
  const { signInWithSocial, loading } = useAuth();
  const theme = useTheme();
  const blocked = disabled || loading;

  const start = (provider: "google" | "apple" | "facebook") => {
    if (requireTerms) {
      Toast.show({
        type: "error",
        text1: "Accept the terms and conditions to continue",
      });
      return;
    }
    void signInWithSocial(provider);
  };

  return (
    <ThemedView style={styles.socialButtonsContainer}>
      <Pressable
        accessibilityLabel="Continue with Facebook"
        disabled={blocked}
        onPress={() => start("facebook")}
        style={[
          styles.socialButton,
          { paddingHorizontal: 16, paddingVertical: 13.9 },
          blocked && styles.disabled,
        ]}
      >
        <FacebookIcon />
      </Pressable>
      <Pressable
        accessibilityLabel="Continue with Google"
        disabled={blocked}
        onPress={() => start("google")}
        style={[
          styles.socialButton,
          { paddingHorizontal: 17, paddingVertical: 8 },
          blocked && styles.disabled,
        ]}
      >
        <GoogleIcon />
      </Pressable>
      {Platform.OS === "ios" ? (
        <Pressable
          accessibilityLabel="Continue with Apple"
          disabled={blocked}
          onPress={() => start("apple")}
          style={[
            styles.socialButton,
            { paddingHorizontal: 18.5, paddingVertical: 14 },
            blocked && styles.disabled,
          ]}
        >
          <AppleIcon color={theme.text} />
        </Pressable>
      ) : null}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  socialButtonsContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 24,
  },
  socialButton: {
    borderWidth: 0.5,
    borderColor: "#6B728080",
    borderRadius: 100,
    alignItems: "center",
    justifyContent: "center",
  },
  disabled: {
    opacity: 0.5,
  },
});
