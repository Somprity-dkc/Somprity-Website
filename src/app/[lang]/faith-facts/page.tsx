import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { hasLocale } from "@/lib/i18n";
import { getDictionary } from "@/i18n/dict";
import { pageMeta } from "@/lib/seo";
import { FaithFacts } from "@/components/home/faith-facts";


export async function generateMetadata({ params }: PageProps<"/[lang]/faith-facts">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { seo } = getDictionary(lang);
  return pageMeta({ lang, path: "/faith-facts", title: seo.faithFacts.title, description: seo.faithFacts.description });
}

export default async function FaithFactsPage({ params }: PageProps<"/[lang]/faith-facts">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const d = getDictionary(lang);
  return <FaithFacts lang={lang} d={d.facts} />;
}
