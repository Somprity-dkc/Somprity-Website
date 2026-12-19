import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Play } from "lucide-react";
import { hasLocale, href, t, type Locale } from "@/lib/i18n";
import { getDictionary } from "@/i18n/dict";
import { pageMeta } from "@/lib/seo";
import { getVideos } from "@/lib/data";
import { secsLabel } from "@/components/home/video-list";

export async function generateStaticParams() {
  const videos = await getVideos();
  return videos.flatMap((v) => [
    { lang: "bn", slug: v.slug },
    { lang: "en", slug: v.slug },
  ]);
}

export async function generateMetadata({ params }: PageProps<"/[lang]/videos/[slug]">): Promise<Metadata> {
  const videos = await getVideos();
  const { lang, slug } = await params;
  const v = videos.find((x) => x.slug === slug);
  if (!hasLocale(lang) || !v) return {};
  return pageMeta({
    lang,
    path: `/videos/${v.slug}`,
    title: lang === "bn" ? v.title_bn : v.title_en,
    description: getDictionary(lang).seo.videos.description,
    image: v.thumb,
    type: "article",
  });
}

export default async function VideoDetail({ params }: PageProps<"/[lang]/videos/[slug]">) {
  const videos = await getVideos();
  const { lang, slug } = await params;
  if (!hasLocale(lang)) notFound();
  const v = videos.find((x) => x.slug === slug);
  if (!v) notFound();
  const l = lang as Locale;
  const d = getDictionary(l);
  const rest = videos.filter((x) => x.slug !== v.slug);
  // The clips live on the platforms; until the embed ids land, the poster stands in.
  const live = v.url && v.url !== "#";

  return (
    <article className="khata-pad mx-auto max-w-[80rem] pb-9 pt-5">
      <p className="text-[0.85rem] font-medium text-orange-ink">
        <Link href={href(l, "/videos")} className="no-underline hover:underline">
          {d.sections.video}
        </Link>
      </p>
      <h1 className="mt-2 max-w-[28ch] font-display text-[clamp(1.8rem,3.2vw,2.6rem)] font-normal leading-[1.14] tracking-[-0.015em] text-navy">
        {t(v, "title", l)}
      </h1>
      <p className="mt-2 text-[0.9rem] text-navy-soft">
        {secsLabel(v, l)} · {v.platform}
      </p>

      <div className="mt-5 grid gap-8 lg:grid-cols-[minmax(0,1fr)_20.5rem]">
        <div>
          <div className="relative aspect-video overflow-hidden bg-sheet-2">
            <Image src={v.thumb} alt="" fill priority sizes="(min-width:1024px) 52rem, 100vw" className="object-cover" />
            <span className="absolute inset-0 grid place-items-center">
              <span className="grid size-16 place-items-center rounded-full bg-navy/85 text-sheet">
                <Play size={26} fill="currentColor" aria-hidden />
              </span>
            </span>
          </div>
          {live ? (
            <a
              href={v.url}
              target="_blank"
              rel="noreferrer noopener"
              className="mt-3 inline-flex items-center gap-2 border-b-2 border-orange pb-0.5 text-[0.95rem] text-navy no-underline transition-colors hover:text-orange"
            >
              {d.pages.watchOn} {v.platform}
            </a>
          ) : (
            <p className="mt-3 text-[0.88rem] text-navy-soft">{d.pages.embedSoon}</p>
          )}
        </div>

        <aside aria-labelledby="more-video">
          <h2 id="more-video" className="border-b-2 border-navy pb-2 font-display text-[1.2rem] font-normal text-navy">
            {d.pages.more}
          </h2>
          <ul className="mt-2">
            {rest.map((o) => (
              <li key={o.slug} className="border-b border-rule last:border-b-0">
                <Link href={href(l, `/videos/${o.slug}`)} className="group grid grid-cols-[7.5rem_minmax(0,1fr)] items-start gap-3 py-3 no-underline">
                  <span className="relative block aspect-video overflow-hidden bg-sheet-2">
                    <Image src={o.thumb} alt="" fill sizes="120px" className="object-cover" />
                    <span className="absolute inset-0 grid place-items-center">
                      <span className="grid size-7 place-items-center rounded-full bg-navy/80 text-sheet">
                        <Play size={12} fill="currentColor" aria-hidden />
                      </span>
                    </span>
                  </span>
                  <span>
                    <span className="block text-[0.98rem] leading-[1.35] text-navy transition-colors group-hover:text-teal">{t(o, "title", l)}</span>
                    <span className="mt-1 block text-[0.78rem] text-navy-soft">{secsLabel(o, l)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </article>
  );
}
