import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { hasLocale } from "@/lib/i18n";
import { getDictionary } from "@/i18n/dict";
import { pageMeta } from "@/lib/seo";
import { getPosts } from "@/lib/data";
import { Resources } from "@/components/home/resources";


export async function generateMetadata({ params }: PageProps<"/[lang]/resources">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { seo } = getDictionary(lang);
  // /resources and /articles both render getPosts() — the same five pieces of
  // writing under two addresses. To a search engine that is duplicate content,
  // and it makes the two pages compete with each other for the same words.
  //
  // The page stays, because readers reach it from the footer and it presents
  // the list differently. It is kept out of the index until it has material of
  // its own, which PLAN.md records as still missing: there is no admin section
  // for resources and nothing distinct to show. `follow` stays on, so the links
  // out of it still count.
  return {
    ...pageMeta({ lang, path: "/resources", title: seo.resources.title, description: seo.resources.description }),
    robots: { index: false, follow: true },
  };
}

export default async function ResourcesPage({ params }: PageProps<"/[lang]/resources">) {
  const posts = await getPosts();
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const d = getDictionary(lang);
  return <Resources lang={lang} d={d.resources} posts={posts} />;
}
