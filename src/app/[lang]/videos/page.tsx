import { notFound } from "next/navigation";
import { hasLocale } from "@/lib/i18n";
import { getDictionary } from "@/i18n/dict";
import { getVideos } from "@/lib/data";
import { SectionPage } from "@/components/section-page";
import { VideoList } from "@/components/home/video-list";

export default async function VideosPage({ params }: PageProps<"/[lang]/videos">) {
  const videos = await getVideos();
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const d = getDictionary(lang);
  return (
    <SectionPage lang={lang} title={d.pages.videos.title} lede={d.pages.videos.lede} count={videos.length} countLabel={d.pages.countVideos}>
      <VideoList lang={lang} items={videos} />
    </SectionPage>
  );
}
