import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Link2, Printer } from "lucide-react";
import { href, numberFmt, type Locale } from "@/lib/i18n";
import type { Dict } from "@/i18n/dict";
import type { Block, Post } from "@/data/samples";
import { ShareRail } from "./share-rail";

export type ArticleMeta = {
  kicker: string;
  title: string;
  standfirst: string;
  author: string;
  role: string;
  portrait?: string;
  date: string;
  minutes?: number;
  /** Left out when there is no picture that belongs to the piece. */
  hero?: string;
  heroCaption?: string;
  tags: string[];
  sources: { title: string; publisher: string; url?: string }[];
  related?: { title: string; verdict: string; verdictClass: string };
};

/** Reading column + sticky share rail + sticky sidebar, on the 24-column page grid. */
export function ArticlePage({
  lang,
  d,
  meta,
  body,
  readNext,
}: {
  lang: Locale;
  d: Dict;
  meta: ArticleMeta;
  body: Block[];
  readNext: Post[];
}) {
  const nf = numberFmt(lang);
  const headings = body.filter((b): b is Extract<Block, { t: "h2" }> => b.t === "h2");
  const txt = (b: { bn: string; en: string }) => (lang === "bn" ? b.bn : b.en);
  const slugOf = (s: string) => `h-${s.replace(/\s+/g, "-").slice(0, 40)}`;

  return (
    <article className="khata-pad mx-auto max-w-[80rem] pb-9 pt-5">
      {/* ---- masthead of the piece ---- */}
      <header className="max-w-[52rem]">
        <p className="text-[0.84rem] font-medium text-orange-ink">{meta.kicker}</p>
        <h1 className="mt-2 font-display text-[clamp(2rem,4vw,3.1rem)] font-normal leading-[1.1] tracking-[-0.015em] text-navy">{meta.title}</h1>
        <p className="mt-4 text-[1.15rem] leading-[1.6] text-navy-soft">{meta.standfirst}</p>

        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3 border-y border-rule py-3">
          {meta.portrait && (
            <span className="relative size-10 shrink-0 overflow-hidden rounded-full bg-sheet-2">
              <Image src={meta.portrait} alt="" fill sizes="40px" className="object-cover" />
            </span>
          )}
          <span className="text-[0.92rem] text-navy-soft">
            <b className="font-medium text-navy">{meta.author}</b> · {meta.role}
            <br />
            {meta.date}
            {meta.minutes ? ` · ${nf.format(meta.minutes)} ${d.front.minutes}` : null}
          </span>
          <span className="ml-auto flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 border border-rule px-2.5 py-1 text-[0.82rem] text-navy-soft">
              <Link2 size={14} aria-hidden /> {d.article.copy}
            </span>
            <span className="inline-flex items-center gap-1.5 border border-rule px-2.5 py-1 text-[0.82rem] text-navy-soft">
              <Printer size={14} aria-hidden /> {d.article.print}
            </span>
          </span>
        </div>
      </header>

      {/* ---- hero figure, full content width ---- */}
      {meta.hero && (
        <figure className="mt-8">
          <div className="relative aspect-[21/9] overflow-hidden bg-sheet-2">
            <Image src={meta.hero} alt="" fill priority sizes="100vw" className="object-cover" />
          </div>
          {meta.heroCaption && <figcaption className="mt-2 text-[0.82rem] text-navy-soft">{meta.heroCaption}</figcaption>}
        </figure>
      )}

      {/* ---- body grid ---- */}
      <div className="mt-10 grid grid-cols-4 gap-4 sm:grid-cols-12 lg:grid-cols-24">
        <ShareRail label={d.article.share} copy={d.article.copy} />

        <div className="col-span-4 sm:col-span-12 lg:col-start-4 lg:col-span-13">
          <div className="max-w-[40rem]">
            {body.map((b, i) => {
              if (b.t === "p") return <p key={i} className="mt-5 text-[1.09rem] leading-[1.85] text-navy first:mt-0">{txt(b)}</p>;
              if (b.t === "h2")
                return (
                  <h2 key={i} id={slugOf(txt(b))} className="mt-10 scroll-mt-28 font-display text-[1.55rem] font-normal leading-tight text-navy">
                    {txt(b)}
                  </h2>
                );
              if (b.t === "quote")
                return (
                  <blockquote key={i} className="mt-7 border-l-[3px] border-orange pl-5 font-display text-[1.3rem] leading-[1.5] text-navy">
                    {txt(b)}
                  </blockquote>
                );
              if (b.t === "list")
                return (
                  <ul key={i} className="mt-5 grid gap-2 pl-5 text-[1.05rem] leading-[1.8] text-navy [&>li]:list-disc">
                    {(lang === "bn" ? b.bn : b.en).map((li) => (
                      <li key={li}>{li}</li>
                    ))}
                  </ul>
                );
              return (
                <figure key={i} className="mt-8">
                  <div className="relative aspect-[16/10] overflow-hidden bg-sheet-2">
                    <Image src={b.src} alt="" fill sizes="(min-width:1024px) 40rem, 100vw" className="object-cover" />
                  </div>
                  <figcaption className="mt-2 text-[0.82rem] text-navy-soft">{txt(b)}</figcaption>
                </figure>
              );
            })}

            {/* correction notice */}
            <aside className="mt-10 border-l-[3px] border-gold bg-sheet-2/50 px-4 py-3">
              <p className="text-[0.84rem] font-semibold text-navy">{d.article.correction}</p>
              <p className="mt-1 text-[0.92rem] leading-[1.6] text-navy-soft">{d.article.correctionNote}</p>
            </aside>

            {/* tags */}
            <ul className="mt-6 flex flex-wrap gap-2" aria-label={d.article.tags}>
              {meta.tags.map((t) => (
                <li key={t} className="border border-rule px-2.5 py-1 text-[0.82rem] text-navy-soft">
                  #{t}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* ---- sidebar ---- */}
        <aside className="col-span-4 sm:col-span-12 lg:col-start-18 lg:col-span-7 lg:sticky lg:top-24 lg:self-start">
          {headings.length > 0 && (
            <nav aria-label={d.article.contents} className="border border-rule p-4">
              <h2 className="text-[0.82rem] font-semibold uppercase tracking-[0.08em] text-navy-soft">{d.article.contents}</h2>
              <ol className="mt-2 grid gap-1.5 text-[0.95rem]">
                {headings.map((h) => (
                  <li key={txt(h)}>
                    <a href={`#${slugOf(txt(h))}`} className="text-navy no-underline hover:text-orange">
                      {txt(h)}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          )}

          <section className="mt-4 border border-rule p-4">
            <h2 className="text-[0.82rem] font-semibold uppercase tracking-[0.08em] text-navy-soft">{d.article.sources}</h2>
            <ol className="mt-2 grid gap-2 text-[0.92rem] leading-[1.5]">
              {meta.sources.map((s, i) => (
                <li key={`${i}-${s.title}`}>
                  {s.url ? (
                    <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-navy underline decoration-teal/50 hover:text-teal">
                      {s.title}
                    </a>
                  ) : (
                    <span className="text-navy">{s.title}</span>
                  )}
                  <span className="block text-navy-soft">{s.publisher}</span>
                </li>
              ))}
            </ol>
          </section>

          {meta.related && (
            <section className="mt-4 border border-rule p-4">
              <h2 className="text-[0.82rem] font-semibold uppercase tracking-[0.08em] text-navy-soft">{d.article.related}</h2>
              <p className={`mt-2 stamp ${meta.related.verdictClass}`}>{meta.related.verdict}</p>
              <p className="mt-2 text-[1rem] leading-[1.4] text-navy">{meta.related.title}</p>
              <Link
                href={href(lang, "/incidents")}
                className="mt-2 inline-flex items-center gap-1.5 border-b-2 border-orange pb-0.5 text-[0.9rem] text-navy no-underline hover:text-orange"
              >
                {d.article.onMap} <ArrowRight size={14} aria-hidden />
              </Link>
            </section>
          )}
        </aside>
      </div>

      {/* ---- read next ---- */}
      <section aria-labelledby="read-next" className="mt-10 border-t-2 border-navy pt-5">
        <h2 id="read-next" className="font-display text-[1.5rem] font-normal text-navy">
          {d.article.readNext}
        </h2>
        <div className="mt-5 grid grid-cols-4 gap-4 sm:grid-cols-12 lg:grid-cols-24">
          {readNext.slice(0, 4).map((p, i) => (
            <article key={p.slug} className="col-span-4 sm:col-span-6 lg:col-span-6">
              <Link href={href(lang, `/articles/${p.slug}`)} className="group block no-underline">
                <div className="relative aspect-[4/3] overflow-hidden bg-sheet-2">
                  <Image
                    src={["/art/resources-reading.webp", "/art/community-books.webp", "/art/desk-band.webp", "/art/faiths-map.webp"][i % 4]}
                    alt=""
                    fill
                    sizes="(min-width:1024px) 18rem, 50vw"
                    className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                  />
                </div>
                <p className="mt-2.5 text-[0.8rem] font-medium text-orange-ink">{lang === "bn" ? p.kind_bn : p.kind_en}</p>
                <h3 className="mt-1 font-display text-[1.02rem] font-normal leading-[1.3] text-navy transition-colors group-hover:text-teal">
                  {lang === "bn" ? p.title_bn : p.title_en}
                </h3>
              </Link>
            </article>
          ))}
        </div>
      </section>
    </article>
  );
}
