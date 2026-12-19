import Image from "next/image";
import type { Dict } from "@/i18n/dict";
import { scriptClass, scriptWords } from "@/data/script-words";

export function Harmony({ d }: { d: Dict["harmony"] }) {
  return (
    <section aria-labelledby="harmony-title" className="relative overflow-hidden bg-teal-wash py-8 lg:py-10">
      <div className="khata-pad mx-auto grid max-w-[80rem] items-center gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <figure className="settle-tilt relative">
          <Image src="/art/harmony-courtyard.webp" alt="" width={1000} height={750} sizes="(min-width:1024px) 55vw, 92vw" className="h-auto w-full mix-blend-multiply" />
        </figure>
        <div>
          <img src="/brand/Somprity-Reveal.svg" alt="" className="mb-4 size-14" aria-hidden />
          <h2 id="harmony-title" className="settle text-[clamp(2.4rem,4.6vw,4.2rem)] leading-[1.1] text-teal-deep">
            {d.title}
          </h2>
          <p className="settle mt-5 flex flex-wrap items-baseline gap-x-4 gap-y-1 border-b border-gold/80 pb-3 text-[clamp(1.2rem,2vw,1.7rem)] text-teal-deep/70 sm:pb-2" aria-hidden>
            {scriptWords.harmony.map((w) => (
              <span key={w.script} className={scriptClass[w.script]}>{w.word}</span>
            ))}
          </p>
          <p className="settle mt-6 max-w-[40ch] text-[1.2rem] leading-[1.85] text-navy">{d.body}</p>
          <p className="hand settle mt-8 text-[1.5rem] text-orange-ink">{d.note}</p>
        </div>
      </div>
    </section>
  );
}
