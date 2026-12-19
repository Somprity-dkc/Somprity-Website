import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { hasLocale } from "@/lib/i18n";
import { getDictionary } from "@/i18n/dict";
import { pageMeta } from "@/lib/seo";
import { getPosts } from "@/lib/data";
import { SectionPage } from "@/components/section-page";
import { ArticleList } from "@/components/home/article-list";


export async function generateMetadata({ params }: PageProps<"/[lang]/articles">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { seo } = getDictionary(lang);
  return pageMeta({ lang, path: "/articles", title: seo.articles.title, description: seo.articles.description });
}

export default async function ArticlesPage({ params }: PageProps<"/[lang]/articles">) {
  const posts = await getPosts();
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const d = getDictionary(lang);
  return (
    <SectionPage lang={lang} title={d.pages.articles.title} lede={d.pages.articles.lede} count={posts.length} countLabel={d.pages.count}>
      <ArticleList lang={lang} d={d} posts={posts} />
    </SectionPage>
  );
}
