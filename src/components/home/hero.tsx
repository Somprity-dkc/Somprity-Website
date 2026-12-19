import { getImageProps } from "next/image";
import { ArrowDown, ArrowRight, ShieldCheck } from "lucide-react";
import { href, type Locale } from "@/lib/i18n";
import type { Dict } from "@/i18n/dict";
import type { Incident } from "@/data/samples";
import { MapLayerSwitch } from "@/components/map/map-layer-switch";
import { harmonyStories } from "@/data/samples";
import { ScriptMorph } from "@/components/script/script-morph";
import { BaselineHead } from "@/components/script/baseline-head";
import { scriptWords } from "@/data/script-words";
import { MapLayers } from "@/components/map/map-layers";

const EMPTY = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

/**
 * Opening, exactly one screen tall on every device.
 * Desktop: the deck's painting fills the whole screen; its own torn-paper side holds the words,
 * the people stay anchored right so nobody is ever cropped.
 * Phone: words first, then the whole painting of the three men below.
 */
export function Hero({ lang, d }: { lang: Locale; d: Dict }) {
  // Use <picture> with media queries so each device downloads only its own hero image.
  const desktop = getImageProps({ src: "/art/hero-people-bw.webp", alt: "", width: 1672, height: 941, sizes: "100vw", quality: 82 }).props;
  const mobile = getImageProps({ src: "/art/hero-people-bw-m.webp", alt: "", width: 972, height: 761, sizes: "100vw", quality: 82 }).props;
  return (
    <section aria-labelledby="hero-title" className="relative -mt-16 flex min-h-svh h-auto flex-col overflow-hidden pt-16 lg:-mt-[4.5rem] lg:block lg:h-svh lg:min-h-[34rem] lg:pt-[4.5rem]">
      <div className="absolute inset-0 hidden [container-type:size] lg:block" aria-hidden>
        {/* frame sized to the painting, anchored right, centred: never cropped, edges feathered on the picture itself */}
        <div className="hero-bleed absolute right-0 top-1/2 -translate-y-1/2 aspect-[1672/941] w-[min(100cqw,calc(100cqh*1672/941))]">
          <picture className="block size-full">
            <source media="(min-width: 1024px)" srcSet={desktop.srcSet} sizes={desktop.sizes} />
            <img src={EMPTY} alt="" fetchPriority="high" decoding="async" className="size-full object-cover" />
          </picture>
        </div>
      </div>
      <div className="relative z-10 flex flex-col justify-center gap-[clamp(1rem,3.5svh,2.4rem)] px-5 pt-[clamp(0.5rem,3svh,2rem)] sm:px-8 lg:h-full lg:w-[calc(max(3rem,(100vw-90rem)/2+3rem)+min(38vw,36rem))] lg:pl-[max(3rem,calc((100vw-90rem)/2+3rem))] lg:pr-6 lg:pt-0">
        <ScriptMorph words={scriptWords.peace} lang={lang} />
        <div>
          <h1 id="hero-title" className="text-[clamp(2rem,min(4.4vw,6.2svh),4.2rem)] leading-[1.12] text-navy">
            {d.hero.line1} <span className="text-orange">{d.hero.line2}</span>
          </h1>
          <p className="mt-[clamp(0.5rem,1.6svh,1.25rem)] max-w-[36ch] text-[clamp(1.02rem,2.1svh,1.3rem)] leading-[1.55] text-navy-soft">{d.hero.lede}</p>
          <div className="mt-[clamp(0.9rem,2.8svh,2rem)] flex flex-wrap gap-2.5 sm:gap-3">
            <a href="#map" className="ink-btn ink-btn-primary">
              {d.hero.ctaSecondary} <ArrowDown size={18} aria-hidden />
            </a>
            <a href={href(lang, "/faith-facts")} className="ink-btn ink-btn-ghost bg-paper/60">
              {d.hero.ctaPrimary} <ArrowRight size={18} aria-hidden />
            </a>
          </div>
        </div>
      </div>
      {/* phone: the whole painting below the words, never cropped */}
      <div className="relative mt-auto pt-4 lg:hidden">
        <div className="hero-photo mx-auto aspect-[972/761] w-full max-w-[26rem]">
          <picture className="block size-full">
            <source media="(max-width: 1023px)" srcSet={mobile.srcSet} sizes={mobile.sizes} />
            <img src={EMPTY} alt="" fetchPriority="high" decoding="async" className="size-full object-cover" />
          </picture>
        </div>
      </div>
    </section>
  );
}

/** Second section: the living ink map, the site's centrepiece. */
export function MapSection({ lang, d, incidents }: { lang: Locale; d: Dict; incidents: Incident[] }) {
  return (
    <section id="map" aria-labelledby="map-title" className="scroll-mt-16 border-t border-rule py-5 lg:py-7">
      <div className="khata-pad mx-auto max-w-[80rem]">
        <div className="mb-10">
          <BaselineHead id="map-title" title={d.map.title} sub={d.map.sub} theme="together" />
        </div>
        <MapLayerSwitch lang={lang} d={d.map} incidents={incidents} stories={harmonyStories} initial="sample-dhaka-fake-video">
          <MapLayers />
        </MapLayerSwitch>
        <div className="mt-8 grid gap-2 border-t border-dashed border-rule pt-4 text-[0.92rem] text-navy-soft sm:grid-cols-2 sm:gap-6">
          <p className="flex gap-2">
            <span className="stamp shrink-0 !border-[1.5px] !px-1.5 !py-0 text-[0.78rem] text-orange-ink">{d.map.sampleTag}</span>
            {d.map.sample}
          </p>
          <p className="flex gap-2">
            <ShieldCheck size={18} className="mt-0.5 shrink-0 text-teal" aria-hidden />
            {d.map.privacy}
          </p>
        </div>
        <p className="mt-3 text-[0.75rem] text-navy-soft/80">{d.map.attribution}</p>
      </div>
    </section>
  );
}
