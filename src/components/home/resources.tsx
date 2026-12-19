import Image from "next/image";
import type { Locale } from "@/lib/i18n";
import { numberFmt } from "@/lib/i18n";
import type { Dict } from "@/i18n/dict";
import type { Post } from "@/data/samples";
import { BaselineHead } from "@/components/script/baseline-head";

/** Resources as the khata's contents page: number, title, dotted leader, minutes. */
export function Resources({ lang, d, posts }: { lang: Locale; d: Dict["resources"]; posts: Post[] }) {
  const nf = numberFmt(lang);
  return (
    <section id="resources" aria-labelledby="res-title" className="scroll-mt-20 border-t border-rule py-5 lg:py-7">
      <div className="khata-pad mx-auto grid max-w-[80rem] gap-8 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] lg:items-start lg:gap-10">
        <div>
          <BaselineHead id="res-title" title={d.title} sub={d.sub} theme="knowledge" />
          <span className="stamp mt-4 text-[0.8rem] text-orange-ink">{d.sampleTag}</span>
          <p className="mt-10 text-center font-display text-[1.25rem] font-[800] tracking-[0.04em] text-navy underline decoration-orange decoration-2 underline-offset-8">
            {d.index}
          </p>
          <ol className="mt-6">
            {posts.map((p, i) => (
              <li key={p.slug} className="settle">
                <div className="group grid grid-cols-[2.2rem_1fr_auto] items-baseline gap-x-3 border-b border-rule py-4 sm:grid-cols-[2.6rem_1fr_auto]">
                  <span className="hand text-[1.3rem] text-orange-ink">{nf.format(i + 1)}</span>
                  <span className="flex min-w-0 items-baseline gap-3">
                    <span className="font-display text-[clamp(1.1rem,1.8vw,1.35rem)] font-[700] leading-snug text-navy transition-colors group-hover:text-teal">
                      {lang === "bn" ? p.title_bn : p.title_en}
                    </span>
                    <span className="hidden min-w-8 flex-1 translate-y-[-0.3em] border-b-2 border-dotted border-navy/30 sm:block" aria-hidden />
                  </span>
                  <span className="text-right text-[0.92rem] text-navy-soft">
                    <span className="block font-semibold text-teal">{lang === "bn" ? p.kind_bn : p.kind_en}</span>
                    {nf.format(p.minutes)} {d.minutes}
                  </span>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <figure className="settle-tilt relative hidden self-center lg:block">
          <Image src="/art/resources-reading.webp" alt="" width={960} height={720} sizes="30vw" className="h-auto w-full mix-blend-multiply" />
        </figure>
      </div>
    </section>
  );
}
