import Image from "next/image";
import Link from "next/link";
import { href, type Locale } from "@/lib/i18n";
import type { Opinion } from "@/data/samples";

/**
 * Card grid of columns. The homepage passes `limit` and sends the reader to
 * /opinion for the rest; the archive page passes none.
 */
export function OpinionList({ lang, items, limit }: { lang: Locale; items: Opinion[]; limit?: number }) {
  const shown = limit ? items.slice(0, limit) : items;
  return (
    <div className="grid grid-cols-4 gap-x-4 gap-y-6 sm:grid-cols-12 sm:gap-y-7 lg:grid-cols-24">
      {shown.map((o) => (
        <article key={o.slug} className="settle col-span-2 sm:col-span-6 lg:col-span-8">
          <Link href={href(lang, `/opinion/${o.slug}`)} className="group block no-underline">
            <div className="relative aspect-[16/10] overflow-hidden bg-sheet-2">
              <Image
                src={o.art}
                alt=""
                fill
                sizes="(min-width:1024px) 25rem, 50vw"
                className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
              />
            </div>
            <h3 className="mt-2.5 font-display text-[1rem] font-normal leading-[1.3] text-navy transition-colors group-hover:text-teal sm:mt-3 sm:text-[1.2rem] sm:leading-[1.25]">
              {o.title_bn && lang === "bn" ? o.title_bn : o.title_en}
            </h3>
            <p className="mt-2 hidden text-[0.95rem] leading-[1.6] text-navy-soft sm:block">{lang === "bn" ? o.dek_bn : o.dek_en}</p>
            <div className="mt-2 flex items-center gap-2 sm:mt-3 sm:gap-2.5">
              <span className="relative size-6 shrink-0 overflow-hidden rounded-full bg-sheet-2 sm:size-8">
                <Image src={o.portrait} alt="" fill sizes="32px" className="object-cover" />
              </span>
              <span className="text-[0.78rem] text-navy-soft sm:text-[0.84rem]">
                <b className="font-medium text-navy">{lang === "bn" ? o.author_bn : o.author_en}</b>
                <span className="hidden sm:inline"> · {lang === "bn" ? o.role_bn : o.role_en}</span>
              </span>
            </div>
          </Link>
        </article>
      ))}
    </div>
  );
}
