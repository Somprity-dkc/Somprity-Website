import { notFound } from "next/navigation";
import { hasLocale } from "@/lib/i18n";
import { getDictionary } from "@/i18n/dict";
import { getPosts } from "@/lib/data";
import { Resources } from "@/components/home/resources";

export default async function ResourcesPage({ params }: PageProps<"/[lang]/resources">) {
  const posts = await getPosts();
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const d = getDictionary(lang);
  return <Resources lang={lang} d={d.resources} posts={posts} />;
}
