import { ContentScreen, ContentSection } from "@/components/ui/content/content-screen";
import { TERMS_SECTIONS } from "@/constants/content";

export default function TermsScreen() {
  return (
    <ContentScreen title="Terms">
      {TERMS_SECTIONS.map((section) => (
        <ContentSection
          key={section.title}
          title={section.title}
          body={section.body}
        />
      ))}
    </ContentScreen>
  );
}
