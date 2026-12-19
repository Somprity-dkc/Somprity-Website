import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { hasLocale } from "@/lib/i18n";
import { getDictionary } from "@/i18n/dict";
import { pageMeta } from "@/lib/seo";
import { getOpinions } from "@/lib/data";
import { SectionPage } from "@/components/section-page";
import { OpinionList } from "@/components/home/opinion-list";


export async function generateMetadata({ params }: PageProps<"/[lang]/opinion">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { seo } = getDictionary(lang);
  return pageMeta({ lang, path: "/opinion", title: seo.opinion.title, description: seo.opinion.description });
}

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
