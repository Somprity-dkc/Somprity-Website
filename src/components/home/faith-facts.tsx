import type { Locale } from "@/lib/i18n";
import type { Dict } from "@/i18n/dict";
import { BaselineHead } from "@/components/script/baseline-head";
import { FactStory } from "@/components/home/fact-story";
import { DebunkLedger } from "@/components/home/debunk-ledger";
import { debunks } from "@/data/samples";

export function FaithFacts({ lang, d }: { lang: Locale; d: Dict["facts"] }) {
  return (
    <section id="facts" aria-labelledby="facts-title" className="relative scroll-mt-16 border-t border-rule pt-7 lg:pt-8">
      <div className="mx-auto max-w-[80rem] px-5 sm:px-8 lg:px-12">
        <BaselineHead id="facts-title" title={d.title} sub={d.intent} theme="truth" />
      </div>
      <FactStory lang={lang} d={d} />
      <DebunkLedger lang={lang} d={d.ledger} items={debunks} />
    </section>
  );
}
