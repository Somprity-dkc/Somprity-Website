import { notFound } from "next/navigation";
import { hasLocale } from "@/lib/i18n";
import { getDictionary } from "@/i18n/dict";
import { getOpinions } from "@/lib/data";
import { SectionPage } from "@/components/section-page";
import { OpinionList } from "@/components/home/opinion-list";

export default async function OpinionIndexPage({ params }: PageProps<"/[lang]/opinion">) {
  const opinions = await getOpinions();
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const d = getDictionary(lang);
  return (
    <SectionPage lang={lang} title={d.pages.opinion.title} lede={d.pages.opinion.lede} count={opinions.length} countLabel={d.pages.count}>
      <OpinionList lang={lang} items={opinions} />
    </SectionPage>
  );
}
