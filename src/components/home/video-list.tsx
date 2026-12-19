import Image from "next/image";
import Link from "next/link";
import { Play } from "lucide-react";
import { href, numberFmt, t, type Locale } from "@/lib/i18n";
import type { Video } from "@/data/samples";

export const secsLabel = (v: Video, lang: Locale) => `${numberFmt(lang).format(v.seconds)}${lang === "bn" ? " সেকেন্ড" : "s"}`;

/** Card grid of videos, every card the same size. Used on the /videos archive. */
export function VideoList({ lang, items }: { lang: Locale; items: Video[] }) {
  return (
    <div className="grid grid-cols-4 gap-x-4 gap-y-6 sm:grid-cols-12 sm:gap-y-7 lg:grid-cols-24">
      {items.map((v) => (
        <article key={v.slug} className="settle col-span-2 sm:col-span-6 lg:col-span-8">
          <Link href={href(lang, `/videos/${v.slug}`)} className="group block no-underline">
            <div className="relative aspect-video overflow-hidden bg-sheet-2">
              <Image
                src={v.thumb}
                alt=""
                fill
                sizes="(min-width:1024px) 25rem, 50vw"
                className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
              />
              <span className="absolute inset-0 grid place-items-center">
                <span className="grid size-10 place-items-center rounded-full bg-navy/85 text-sheet transition-transform duration-300 group-hover:scale-110 sm:size-14">
                  <Play size={18} fill="currentColor" aria-hidden />
                </span>
              </span>
            </div>
            <h3 className="mt-2.5 font-display text-[1rem] font-normal leading-[1.3] text-navy transition-colors group-hover:text-teal sm:mt-3 sm:text-[1.15rem] sm:leading-[1.28]">
              {t(v, "title", lang)}
            </h3>
            <p className="mt-1.5 text-[0.78rem] text-navy-soft sm:text-[0.82rem]">
              {secsLabel(v, lang)} · {v.platform}
            </p>
          </Link>
        </article>
      ))}
    </div>
  );
}
