import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";
import { href, t, type Locale } from "@/lib/i18n";
import type { Dict } from "@/i18n/dict";
import type { Debunk, Opinion, Post, Video } from "@/data/samples";
import { FactCheckList } from "./fact-check-list";
import { OpinionList } from "./opinion-list";
import { ArticleList } from "./article-list";
import { secsLabel } from "./video-list";

/** The 24-column page grid every section below the lead sits on. */
export const GRID = "grid grid-cols-4 gap-4 sm:grid-cols-12 lg:grid-cols-24";

export function SectionHead({
  title,
  sub,
  to,
  more,
}: {
  title: string;
  sub?: string;
  to?: string;
  more?: string;
}) {
  return (
    <div className="mb-5">
      <div className="flex items-baseline justify-between gap-4 pb-2">
      <h2 className="settle font-display text-[clamp(1.5rem,2.4vw,1.9rem)] font-normal leading-tight text-navy">{title}</h2>
      {to && more ? (
        <Link href={to} className="group/more inline-flex shrink-0 items-center gap-2.5 no-underline">
          <span className="text-[0.95rem] font-medium text-navy transition-colors group-hover/more:text-orange-ink">{more}</span>
          <span
            aria-hidden
            className="grid size-7 place-items-center bg-orange text-sheet transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/more:translate-x-1"
          >
            <ArrowRight size={15} />
          </span>
        </Link>
      ) : (
        sub && <span className="shrink-0 text-[0.84rem] text-navy-soft">{sub}</span>
      )}
      </div>
      {/* the strongest horizontal on the page, so it is worth drawing in */}
      <span data-rule-draw aria-hidden className="block h-0.5 bg-navy" />
    </div>
  );
}

function Section({ id, label, children }: { id?: string; label: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-label={label} className="py-5 lg:py-7">
      <div className="khata-pad mx-auto max-w-[80rem]">{children}</div>
    </section>
  );
}

/* ---------------- fact-checks: three, then expand ---------------- */

export function FactChecks({ lang, d, debunks }: { lang: Locale; d: Dict; debunks: Debunk[] }) {
  return (
    <Section id="fact-checks" label={d.sections.factCheck}>
      <SectionHead title={d.sections.factCheck} to={href(lang, "/fact-checks")} more={d.sections.seeAll} />
      <FactCheckList lang={lang} items={debunks} labels={d.facts.ledger.verdicts} limit={3} />
    </Section>
  );
}

/* ---------------- opinion ---------------- */

export function Opinions({ lang, d, items }: { lang: Locale; d: Dict; items: Opinion[] }) {
  return (
    <Section id="opinion" label={d.sections.opinion}>
      <SectionHead title={d.sections.opinion} to={href(lang, "/opinion")} more={d.sections.seeAll} />
      <OpinionList lang={lang} items={items} limit={3} />
    </Section>
  );
}

/* ---------------- articles ---------------- */

export function Articles({ lang, d, posts }: { lang: Locale; d: Dict; posts: Post[] }) {
  return (
    <Section id="articles" label={d.sections.articles}>
      <SectionHead title={d.sections.articles} to={href(lang, "/articles")} more={d.sections.seeAll} />
      <ArticleList lang={lang} d={d} posts={posts} limit={4} />
    </Section>
  );
}

/* ---------------- video ---------------- */

export function Videos({ lang, d, items }: { lang: Locale; d: Dict; items: Video[] }) {
  const [featured, ...rest] = items;
  if (!featured) return null;
  return (
    <Section id="video" label={d.sections.video}>
      <SectionHead title={d.sections.video} to={href(lang, "/videos")} more={d.sections.watchAll} />
      <div className={GRID}>
        <article className="settle col-span-4 sm:col-span-12 lg:col-span-14">
          <Link href={href(lang, `/videos/${featured.slug}`)} className="group block no-underline">
            <div data-parallax className="relative aspect-video overflow-hidden bg-sheet-2">
              <Image
                src={featured.thumb}
                alt=""
                fill
                sizes="(min-width:1024px) 44rem, 100vw"
                className="scale-[1.07] object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.1]"
              />
              <span className="absolute inset-0 grid place-items-center">
                <span className="grid size-16 place-items-center rounded-full bg-navy/85 text-sheet transition-transform duration-300 group-hover:scale-110">
                  <Play size={24} fill="currentColor" aria-hidden />
                </span>
              </span>
            </div>
            <h3 className="mt-3 font-display text-[1.35rem] font-normal leading-[1.25] text-navy transition-colors group-hover:text-teal">
              {t(featured, "title", lang)}
            </h3>
            <p className="mt-1.5 text-[0.84rem] text-navy-soft">{secsLabel(featured, lang)}</p>
          </Link>
        </article>

        <ul className="col-span-4 sm:col-span-12 lg:col-span-10">
          {rest.slice(0, 3).map((v) => (
            <li key={v.slug} className="border-b border-rule last:border-b-0">
              <Link
                href={href(lang, `/videos/${v.slug}`)}
                className="group grid grid-cols-[7.5rem_minmax(0,1fr)] items-start gap-3 py-3 no-underline"
              >
                <span className="relative block aspect-video overflow-hidden bg-sheet-2">
                  <Image src={v.thumb} alt="" fill sizes="120px" className="object-cover" />
                  <span className="absolute inset-0 grid place-items-center">
                    <span className="grid size-7 place-items-center rounded-full bg-navy/80 text-sheet">
                      <Play size={12} fill="currentColor" aria-hidden />
                    </span>
                  </span>
                </span>
                <span>
                  <span className="block text-[0.98rem] leading-[1.35] text-navy transition-colors group-hover:text-teal">{t(v, "title", lang)}</span>
                  <span className="mt-1 block text-[0.78rem] text-navy-soft">{secsLabel(v, lang)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
