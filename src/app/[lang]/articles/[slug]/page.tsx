import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { hasLocale, type Locale } from "@/lib/i18n";
import { getDictionary } from "@/i18n/dict";
import { ArticleLd, BreadcrumbLd } from "@/components/json-ld";
import { pageMeta, SITE_NAME } from "@/lib/seo";
import { sampleBody } from "@/data/samples";
import { getPosts } from "@/lib/data";
import { ArticlePage, type ArticleMeta } from "@/components/article/article-page";

export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.flatMap((p) => [{ lang: "bn", slug: p.slug }, { lang: "en", slug: p.slug }]);
}

export async function generateMetadata({ params }: PageProps<"/[lang]/articles/[slug]">): Promise<Metadata> {
  const posts = await getPosts();
  const { lang, slug } = await params;
  const post = posts.find((p) => p.slug === slug);
  if (!hasLocale(lang) || !post) return {};
  return pageMeta({
    lang,
    path: `/articles/${post.slug}`,
    title: lang === "bn" ? post.title_bn : post.title_en,
    description: lang === "bn" ? post.kind_bn : post.kind_en,
    type: "article",
  });
}

export default async function ArticleDetail({ params }: PageProps<"/[lang]/articles/[slug]">) {
  const posts = await getPosts();
  const { lang, slug } = await params;
  if (!hasLocale(lang)) notFound();
  const post = posts.find((p) => p.slug === slug);
  if (!post) notFound();
  const d = getDictionary(lang as Locale);
  const bn = lang === "bn";

  const meta: ArticleMeta = {
    kicker: `${d.sections.articles} · ${bn ? post.kind_bn : post.kind_en}`,
    title: bn ? post.title_bn : post.title_en,
    standfirst: bn
      ? "শেয়ার করার আগে ত্রিশ সেকেন্ড থামুন—এই লেখায় ধাপে ধাপে দেখানো হয়েছে কীভাবে নিজেই যাচাই করবেন।"
      : "Pause for thirty seconds before you share. This piece walks through how to check it yourself.",
    author: bn ? "ফাহিম হোসেন" : "Fahim Hossen",
    role: bn ? "সাংবাদিক" : "Journalist",
    portrait: "/team/fahim.webp",
    date: bn ? "মার্চ ২০২৬" : "March 2026",
    minutes: post.minutes,
    hero: "/art/fact-mock-photo.webp",
    heroCaption: bn ? "নমুনা চিত্র: এটি বাস্তব কোনো ঘটনার ছবি নয়।" : "Sample illustration: not a photograph of a real event.",
    tags: bn ? ["যাচাই", "গুজব", "সম্প্রীতি"] : ["verify", "rumour", "harmony"],
    sources: [
      { title: bn ? "ভিডিওটির মূল সংস্করণ (আর্কাইভ)" : "Original upload of the video (archive)", publisher: bn ? "আর্কাইভ" : "Archive" },
      { title: bn ? "স্থানীয় সংবাদমাধ্যমের প্রতিবেদন" : "Local newspaper report", publisher: bn ? "সংবাদমাধ্যম" : "News" },
      { title: bn ? "জেলা প্রশাসনের বিবৃতি" : "District administration statement", publisher: bn ? "সরকারি" : "Official" },
    ],
    related: {
      title: bn ? "পুরোনো ভিডিও ঘিরে উত্তেজনা, স্থানীয় নেতাদের উদ্যোগে পরিস্থিতি শান্ত" : "Old video stirs tension; local leaders calm it",
      verdict: d.map.status.false,
      verdictClass: "text-overprint",
    },
  };

  return (
    <>
      <ArticleLd
        lang={lang as Locale}
        path={`/articles/${post.slug}`}
        headline={bn ? post.title_bn : post.title_en}
        description={meta.standfirst}
        image={meta.hero}
        author={meta.author}
        section={d.sections.articles}
      />
      <BreadcrumbLd
        lang={lang as Locale}
        trail={[
          { name: SITE_NAME[lang as Locale], path: "/" },
          { name: d.sections.articles, path: "/articles" },
          { name: bn ? post.title_bn : post.title_en, path: `/articles/${post.slug}` },
        ]}
      />
      <ArticlePage lang={lang as Locale} d={d} meta={meta} body={sampleBody} readNext={posts.filter((p) => p.slug !== slug)} />
    </>
  );
}
