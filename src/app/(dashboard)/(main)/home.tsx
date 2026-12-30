import NotificationsIcon from "@/assets/icons/notification.svg";
import { Spacer } from "@/components/spacer";
import TabSwitcher, { Tab } from "@/components/tab";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { ProductBriefingModal } from "@/components/ui/briefing/product-briefing-modal";
import { BloodDonorTab } from "@/components/ui/home/blood-donor-tab";
import { WalletWidget } from "@/components/wallet-widget";
import { Fonts } from "@/constants/theme";
import { useProductBriefing } from "@/hooks/use-product-briefing";
import { useTheme } from "@/hooks/use-theme";
import { openRoute } from "@/utils/open-route";
import { Image, Pressable, ScrollView } from "react-native";
import { useEffect, useState } from "react";
import { $api } from "../../../../services/api-client";
import { useAppSelector } from "../../../../stores/hooks";
export default function Home() {
  const { user } = useAppSelector((s) => s.auth);
  const theme = useTheme();
  const { visible: showBriefing, dismissBriefing } = useProductBriefing();
  const [donorStatus, setDonorStatus] = useState("Checking donor status…");

  useEffect(() => {
    let active = true;
    void $api.donors
      .me()
      .then((res) => {
        if (!active) return;
        const profile = res.data;
        if (!profile) {
          setDonorStatus("Not registered as a donor");
          return;
        }
        if (profile.isPermanentDonationBlock === true) {
          setDonorStatus("Donation currently unavailable");
          return;
        }
        if (profile.isInDonationCooldown === true) {
          const until =
            typeof profile.cooldownEndsAt === "string"
              ? ` until ${new Date(profile.cooldownEndsAt).toLocaleDateString()}`
              : "";
          setDonorStatus(`Cooling down${until}`);
          return;
        }
        setDonorStatus(
          profile.isActiveDonor === true ? "Active donor" : "Donor profile on file",
        );
      })
      .catch(() => {
        if (active) setDonorStatus("Not registered as a donor");
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <ThemedView
      safe
      style={{ flex: 1, paddingBottom: 0, paddingHorizontal: 0 }}
    >
      <Spacer height={4} />
      <ThemedView
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          paddingHorizontal: 20,
          alignItems: "center",
        }}
      >
        <ThemedView
          style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
        >
          <Pressable onPress={() => openRoute("/profile")}>
            <Image
              source={{ uri: user?.profileImage ?? "" }}
              style={{
                width: 36,
                height: 36,
                backgroundColor: "transparent",
                borderRadius: 100,
              }}
            />
          </Pressable>
          <ThemedText
            fontFamily={Fonts.inter.bold}
            style={{ color: theme.primary, fontSize: 20, fontWeight: 900 }}
          >
            Hey, {user ? user.firstname : "Will"}
          </ThemedText>
        </ThemedView>
        <Pressable
          style={{
            width: 45,
            height: 45,
            borderWidth: 1,
            borderRadius: 25,
            justifyContent: "center",
            alignItems: "center",
            padding: 4,
            borderColor: theme.primary,
          }}
          onPress={() => openRoute("/notification")}
        >
          <NotificationsIcon color={theme.text} />
        </Pressable>
      </ThemedView>
      <Spacer height={24} />
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingBottom: 20,
        }}
        showsVerticalScrollIndicator={false}
      >
        <WalletWidget />

        <Spacer height={12} />
        <Pressable onPress={() => openRoute("/donate")}>
          <ThemedText style={{ color: theme.textSecondary }}>
            {donorStatus}
          </ThemedText>
        </Pressable>

        <Spacer height={16} />
        <TabSwitcher>
          <Tab title="Blood Donor">
            <BloodDonorTab />
          </Tab>
          <Tab title="More pathways">
            <ThemedView style={{ gap: 10 }}>
              <ThemedText>
                Register for sperm, egg, plasma, or platelets from Donate.
              </ThemedText>
              <ThemedText
                style={{ color: theme.primary }}
                onPress={() => openRoute("/donate")}
              >
                Open donation pathways
              </ThemedText>
              <ThemedText
                style={{ color: theme.primary }}
                onPress={() => openRoute("/news")}
              >
                Health news
              </ThemedText>
              <ThemedText
                style={{ color: theme.primary }}
                onPress={() => openRoute("/learn")}
              >
                Learn about donation
              </ThemedText>
            </ThemedView>
          </Tab>
        </TabSwitcher>
      </ScrollView>

      <ProductBriefingModal
        visible={showBriefing}
        onDismiss={dismissBriefing}
      />
    </ThemedView>
  );
}
