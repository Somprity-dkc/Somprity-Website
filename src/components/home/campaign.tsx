import { Clapperboard, Send, Smartphone } from "lucide-react";
import type { Dict } from "@/i18n/dict";
import { href, type Locale } from "@/lib/i18n";
import { scriptClass, scriptWords } from "@/data/script-words";
import { Filmstrip } from "@/components/home/filmstrip";

const ICONS = [Clapperboard, Smartphone, Send];

/** Navy "khata cover" spread: the campaign gets the one drenched surface on the page. */
export function Campaign({ lang, d }: { lang: Locale; d: Dict["campaign"] }) {
  return (
    <section id="campaigns" aria-labelledby="camp-title" className="relative scroll-mt-20 overflow-hidden bg-navy-deep py-10 text-sheet lg:py-12">
      <div className="khata-pad mx-auto max-w-[80rem]">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] lg:items-center">
          <div>
            <h2 id="camp-title" className="settle text-[clamp(2.6rem,6vw,5.4rem)] leading-[1.05] text-orange">
              {d.title}
            </h2>
            <p className="settle mt-5 flex flex-wrap items-baseline gap-x-4 gap-y-1 border-b border-gold/60 pb-2 text-[clamp(1.2rem,2vw,1.6rem)] text-sheet/60" aria-hidden>
              {scriptWords.peace.map((w) => (
                <span key={w.script} className={scriptClass[w.script]}>{w.word}</span>
              ))}
            </p>
            <p className="settle mt-6 max-w-[38ch] text-[1.2rem] leading-[1.8] text-sheet/85">{d.sub}</p>
            <ol className="mt-10 grid gap-5">
              {d.steps.map((s, i) => {
                const Icon = ICONS[i];
                return (
                  <li key={s} className="settle flex items-center gap-4">
                    <span className="grid size-12 shrink-0 place-items-center rounded-full bg-sheet/10 text-orange">
                      <Icon size={22} aria-hidden />
                    </span>
                    <span className="text-[1.12rem] font-medium">{s}</span>
                  </li>
                );
              })}
            </ol>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <span className="stamp !border-[2px] text-[1rem] text-orange" style={{ mixBlendMode: "normal", rotate: "-3deg" }}>
                {d.soon}
              </span>
              <a href={href(lang, "/contact")} className="ink-btn bg-orange text-navy hover:bg-[#ec7a43]">
                {d.cta}
              </a>
            </div>
          </div>
          <div className="relative">
            <Filmstrip />
            <p className="hand mt-10 max-w-[30ch] text-[1.35rem] text-teal-wash">{d.quiz}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
