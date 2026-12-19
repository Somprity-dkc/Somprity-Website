import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { hasLocale } from "@/lib/i18n";
import { getDictionary } from "@/i18n/dict";
import { pageMeta } from "@/lib/seo";
import { getDebunks } from "@/lib/data";
import { SectionPage } from "@/components/section-page";
import { FactCheckList } from "@/components/home/fact-check-list";


export async function generateMetadata({ params }: PageProps<"/[lang]/fact-checks">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { seo } = getDictionary(lang);
  return pageMeta({ lang, path: "/fact-checks", title: seo.factChecks.title, description: seo.factChecks.description });
}

export default async function FactChecksPage({ params }: PageProps<"/[lang]/fact-checks">) {
  const debunks = await getDebunks();
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const d = getDictionary(lang);
  return (
    <SectionPage
      lang={lang}
      title={d.pages.factChecks.title}
      lede={d.pages.factChecks.lede}
      count={debunks.length}
      countLabel={d.pages.count}
    >
      <FactCheckList lang={lang} items={debunks} labels={d.facts.ledger.verdicts} />
    </SectionPage>
  );
}
