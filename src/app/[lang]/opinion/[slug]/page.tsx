import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { hasLocale, type Locale } from "@/lib/i18n";
import { getDictionary } from "@/i18n/dict";
import { ArticleLd, BreadcrumbLd } from "@/components/json-ld";
import { pageMeta, SITE_NAME } from "@/lib/seo";
import { sampleBody } from "@/data/samples";
import { getOpinions, getPosts } from "@/lib/data";
import { ArticlePage, type ArticleMeta } from "@/components/article/article-page";

export async function generateStaticParams() {
  const opinions = await getOpinions();
  return opinions.flatMap((o) => [{ lang: "bn", slug: o.slug }, { lang: "en", slug: o.slug }]);
}

export async function generateMetadata({ params }: PageProps<"/[lang]/opinion/[slug]">): Promise<Metadata> {
  const opinions = await getOpinions();
  const { lang, slug } = await params;
  const op = opinions.find((o) => o.slug === slug);
  if (!hasLocale(lang) || !op) return {};
  return pageMeta({
    lang,
    path: `/opinion/${op.slug}`,
    title: lang === "bn" ? op.title_bn : op.title_en,
    description: lang === "bn" ? op.dek_bn : op.dek_en,
    image: op.art,
    type: "article",
  });
}

export default async function OpinionDetail({ params }: PageProps<"/[lang]/opinion/[slug]">) {
  const posts = await getPosts();
  const opinions = await getOpinions();
  const { lang, slug } = await params;
  if (!hasLocale(lang)) notFound();
  const op = opinions.find((o) => o.slug === slug);
  if (!op) notFound();
  const d = getDictionary(lang as Locale);
  const bn = lang === "bn";

  const meta: ArticleMeta = {
    kicker: d.sections.opinion,
    title: bn ? op.title_bn : op.title_en,
    standfirst: bn ? op.dek_bn : op.dek_en,
    author: bn ? op.author_bn : op.author_en,
    role: bn ? op.role_bn : op.role_en,
    portrait: op.portrait,
    date: bn ? "মার্চ ২০২৬" : "March 2026",
    minutes: 5,
    hero: op.art,
    heroCaption: bn ? "নমুনা চিত্র।" : "Sample illustration.",
    tags: bn ? ["মতামত", "সম্প্রীতি"] : ["opinion", "harmony"],
    sources: [
      { title: bn ? "লেখকের নিজস্ব পর্যবেক্ষণ" : "The writer's own reporting", publisher: bn ? "সম্প্রীতি" : "Somprity" },
      { title: bn ? "টিম নির্ভয়ের যাচাই নথি" : "Team Nirbhoy verification notes", publisher: bn ? "সম্প্রীতি" : "Somprity" },
    ],
  };

  return (
    <>
      <ArticleLd
        lang={lang as Locale}
        path={`/opinion/${op.slug}`}
        headline={bn ? op.title_bn : op.title_en}
        description={bn ? op.dek_bn : op.dek_en}
        image={op.art}
        author={bn ? op.author_bn : op.author_en}
        section={d.sections.opinion}
      />
      <BreadcrumbLd
        lang={lang as Locale}
        trail={[
          { name: SITE_NAME[lang as Locale], path: "/" },
          { name: d.sections.opinion, path: "/opinion" },
          { name: bn ? op.title_bn : op.title_en, path: `/opinion/${op.slug}` },
        ]}
      />
      <ArticlePage lang={lang as Locale} d={d} meta={meta} body={sampleBody} readNext={posts} />
    </>
  );
}
