import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { hasLocale, monthFmt, type Locale } from "@/lib/i18n";
import { getDictionary } from "@/i18n/dict";
import { sampleBody } from "@/data/samples";
import { getDebunks, getPosts } from "@/lib/data";
import { ArticlePage, type ArticleMeta } from "@/components/article/article-page";

const VERDICT_CLASS = {
  false: "text-overprint",
  misleading: "text-orange",
  context: "text-gold",
  true: "text-teal",
} as const;

export async function generateStaticParams() {
  const debunks = await getDebunks();
  return debunks.flatMap((f) => [
    { lang: "bn", slug: f.slug },
    { lang: "en", slug: f.slug },
  ]);
}

export async function generateMetadata({ params }: PageProps<"/[lang]/fact-checks/[slug]">): Promise<Metadata> {
  const debunks = await getDebunks();
  const { lang, slug } = await params;
  const f = debunks.find((x) => x.slug === slug);
  if (!hasLocale(lang) || !f) return {};
  return { title: lang === "bn" ? f.claim_bn : f.claim_en };
}

export default async function FactCheckDetail({ params }: PageProps<"/[lang]/fact-checks/[slug]">) {
  const debunks = await getDebunks();
  const posts = await getPosts();
  const { lang, slug } = await params;
  if (!hasLocale(lang)) notFound();
  const f = debunks.find((x) => x.slug === slug);
  if (!f) notFound();
  const d = getDictionary(lang as Locale);
  const bn = lang === "bn";
  const verdict = d.facts.ledger.verdicts[f.verdict];

  const meta: ArticleMeta = {
    kicker: `${d.sections.factCheck} · ${verdict}`,
    title: bn ? f.claim_bn : f.claim_en,
    standfirst: bn ? f.finding_bn : f.finding_en,
    author: bn ? "জোবায়ের আহমাদ" : "Jobair Ahmad",
    role: bn ? "ওসিন্ট ও ডিজিটাল তথ্য যাচাই" : "OSINT, digital verification",
    portrait: "/team/jobair.webp",
    date: monthFmt(lang as Locale).format(new Date(`${f.month}-01T00:00:00Z`)),
    minutes: 4,
    hero: "/art/v-check.webp",
    heroCaption: bn ? "নমুনা চিত্র।" : "Sample illustration.",
    tags: bn ? ["ফ্যাক্ট-চেক", verdict] : ["fact-check", verdict],
    sources: [
      { title: bn ? "মূল পোস্টের সংরক্ষিত কপি" : "Archived copy of the original post", publisher: f.platform },
      { title: bn ? "বিপরীত ছবি অনুসন্ধানের ফল" : "Reverse image search results", publisher: bn ? "সম্প্রীতি" : "Somprity" },
    ],
    related: { title: bn ? f.claim_bn : f.claim_en, verdict, verdictClass: VERDICT_CLASS[f.verdict] },
  };

  return <ArticlePage lang={lang as Locale} d={d} meta={meta} body={sampleBody} readNext={posts} />;
}
