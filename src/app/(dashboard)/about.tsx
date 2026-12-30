import { ContentScreen, ContentSection } from "@/components/ui/content/content-screen";
import { ABOUT_COPY } from "@/constants/content";

export default function AboutScreen() {
  return (
    <ContentScreen title={ABOUT_COPY.title}>
      <ContentSection title="Our mission" body={ABOUT_COPY.mission} />
      <ContentSection title="What we do" body={ABOUT_COPY.detail} />
    </ContentScreen>
  );
}
