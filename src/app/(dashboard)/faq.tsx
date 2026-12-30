import { ContentScreen, ContentSection } from "@/components/ui/content/content-screen";
import { FAQ_ITEMS } from "@/constants/content";

export default function FaqScreen() {
  return (
    <ContentScreen title="FAQ">
      {FAQ_ITEMS.map((item) => (
        <ContentSection
          key={item.question}
          title={item.question}
          body={item.answer}
        />
      ))}
    </ContentScreen>
  );
}
