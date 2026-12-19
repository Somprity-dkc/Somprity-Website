import { notFound } from "next/navigation";
import { hasLocale } from "@/lib/i18n";
import { getDictionary } from "@/i18n/dict";
import { getDebunks, getHarmonyStories, getIncidents, getFront, getOpinions, getPosts, getVideos } from "@/lib/data";
import { FrontGrid } from "@/components/home/front";
import { FactChecks, Opinions, Articles, Videos } from "@/components/home/sections";

export default async function Home({ params }: PageProps<"/[lang]">) {
  const incidents = await getIncidents();
  const debunks = await getDebunks();
  const posts = await getPosts();
  const opinions = await getOpinions();
  const harmonyStories = await getHarmonyStories();
  const videos = await getVideos();
  const front = await getFront();
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const d = getDictionary(lang);
  return (
    <>
      <FrontGrid lang={lang} d={d} incidents={incidents} stories={harmonyStories} posts={posts} front={front} />
      <FactChecks lang={lang} d={d} debunks={debunks} />
      <Opinions lang={lang} d={d} items={opinions} />
      <Articles lang={lang} d={d} posts={posts} />
      <Videos lang={lang} d={d} items={videos} />
    </>
  );
}
