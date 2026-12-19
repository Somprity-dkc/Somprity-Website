import Image from "next/image";
import Link from "next/link";
import { href, numberFmt, t, type Locale } from "@/lib/i18n";
import type { Dict } from "@/i18n/dict";
import type { Post } from "@/data/samples";

const ARTICLE_ART = ["/art/resources-reading.webp", "/art/community-books.webp", "/art/desk-band.webp", "/art/faiths-map.webp"];

/**
 * Card grid of articles. The homepage passes `limit` and sends the reader to
 * /articles for the rest; the archive page passes none.
 */
export function ArticleList({ lang, d, posts, limit }: { lang: Locale; d: Dict; posts: Post[]; limit?: number }) {
  const nf = numberFmt(lang);
  const shown = limit ? posts.slice(0, limit) : posts;
  return (
    <div className="grid grid-cols-4 gap-x-4 sm:grid-cols-12 sm:gap-y-7 lg:grid-cols-24">
      {shown.map((p, i) => (
        <article key={p.slug} className="settle col-span-4 border-b border-rule last:border-b-0 sm:col-span-6 sm:border-b-0 lg:col-span-6">
          {/* phone: thumbnail beside the headline, so a list is a list and not a column of posters */}
          <Link
            href={href(lang, `/articles/${p.slug}`)}
            className="group grid grid-cols-[6.5rem_minmax(0,1fr)] items-start gap-3.5 py-3.5 no-underline sm:block sm:gap-0 sm:py-0"
          >
            <div className="relative aspect-[4/3] overflow-hidden bg-sheet-2">
              <Image
                src={ARTICLE_ART[i % ARTICLE_ART.length]}
                alt=""
                fill
                sizes="(min-width:1024px) 18rem, (min-width:640px) 50vw, 7rem"
                className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
              />
            </div>
            <div className="sm:mt-3">
              <p className="text-[0.76rem] font-medium text-orange-ink sm:text-[0.8rem]">{t(p, "kind", lang)}</p>
              <h3 className="mt-1 font-display text-[1.02rem] font-normal leading-[1.3] text-navy transition-colors group-hover:text-teal sm:text-[1.05rem]">
                {t(p, "title", lang)}
              </h3>
              <p className="mt-1.5 text-[0.8rem] text-navy-soft sm:text-[0.82rem]">
                {nf.format(p.minutes)} {d.front.minutes}
              </p>
            </div>
          </Link>
        </article>
      ))}
    </div>
  );
}
