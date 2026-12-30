import { ContentScreen, ContentSection } from "@/components/ui/content/content-screen";
import { ThemedText } from "@/components/themed-text";
import { learnPageBySlug } from "@/constants/learn";
import { useLocalSearchParams } from "expo-router";

export default function LearnDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const page = learnPageBySlug(Array.isArray(slug) ? slug[0] : slug);

  if (!page) {
    return (
      <ContentScreen title="Learn">
        <ThemedText>This page is not available.</ThemedText>
      </ContentScreen>
    );
  }

  return (
    <ContentScreen title={page.title}>
      <ContentSection title={page.title} body={page.intro} />
      {page.sections.map((section) => (
        <ContentSection
          key={section.title}
          title={section.title}
          body={section.body}
        />
      ))}
    </ContentScreen>
  );
}
