import { ContentScreen, ContentSection } from "@/components/ui/content/content-screen";
import { PRIVACY_SECTIONS } from "@/constants/content";

export default function PrivacyScreen() {
  return (
    <ContentScreen title="Privacy">
      {PRIVACY_SECTIONS.map((section) => (
        <ContentSection
          key={section.title}
          title={section.title}
          body={section.body}
        />
      ))}
    </ContentScreen>
  );
}
