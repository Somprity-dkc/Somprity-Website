import Image from "next/image";
import Link from "next/link";
import { href, type Locale } from "@/lib/i18n";
import type { Debunk, DebunkVerdict } from "@/data/samples";

const VERDICT_CLASS: Record<DebunkVerdict, string> = {
  false: "text-overprint",
  misleading: "text-orange",
  context: "text-gold",
  true: "text-teal",
};

const ART = ["/art/v-claim.webp", "/art/v-check.webp", "/art/v-books.webp", "/art/v-faiths.webp", "/art/fact-step-claim.webp", "/art/fact-step-context.webp"];

/**
 * Card grid of fact-checks. The homepage passes `limit` and sends the reader
 * to /fact-checks for the rest; the archive page passes none.
 */
export function FactCheckList({
  lang,
  items,
  labels,
  limit,
}: {
  lang: Locale;
  items: Debunk[];
  labels: Record<DebunkVerdict, string>;
  limit?: number;
}) {
  const shown = limit ? items.slice(0, limit) : items;
  return (
    <div className="grid grid-cols-4 gap-x-4 gap-y-6 sm:grid-cols-12 sm:gap-y-7 lg:grid-cols-24">
      {shown.map((f, i) => (
        <article key={f.slug} className="settle col-span-2 sm:col-span-6 lg:col-span-8">
          <Link href={href(lang, `/fact-checks/${f.slug}`)} className="group block no-underline">
            <div className="relative aspect-[16/10] overflow-hidden bg-sheet-2">
              <Image
                src={ART[i % ART.length]}
                alt=""
                fill
                sizes="(min-width:1024px) 25rem, 50vw"
                className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
              />
            </div>
            <p className={`mt-2.5 text-[0.74rem] font-semibold sm:text-[0.8rem] ${VERDICT_CLASS[f.verdict]}`}>{labels[f.verdict]}</p>
            <h3 className="mt-1 font-display text-[1rem] font-normal leading-[1.3] text-navy transition-colors group-hover:text-teal sm:text-[1.15rem] sm:leading-[1.28]">
              {lang === "bn" ? f.claim_bn : f.claim_en}
            </h3>
            {/* the finding is the second read: it would double every card's height on a phone */}
            <p className="mt-2 hidden text-[0.92rem] leading-[1.6] text-navy-soft sm:block">{lang === "bn" ? f.finding_bn : f.finding_en}</p>
          </Link>
        </article>
      ))}
    </div>
  );
}
