import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { hasLocale, type Locale } from "@/lib/i18n";
import { getDictionary } from "@/i18n/dict";
import { pageMeta } from "@/lib/seo";
import { getHarmonyStories, getIncidents } from "@/lib/data";
import { MapLayerSwitch } from "@/components/map/map-layer-switch";
import { MapLayers } from "@/components/map/map-layers";

export async function generateMetadata({ params }: PageProps<"/[lang]/incidents">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { seo } = getDictionary(lang);
  return pageMeta({ lang, path: "/incidents", title: seo.incidents.title, description: seo.incidents.description });
}

/** Incident Watch: the living ink map on a page of its own. */
export default async function IncidentsPage({ params }: PageProps<"/[lang]/incidents">) {
  const incidents = await getIncidents();
  const harmonyStories = await getHarmonyStories();
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const d = getDictionary(lang as Locale);
  const hasSamples = [...incidents, ...harmonyStories].some((i) => i.isSample);
  const initial = incidents.find((i) => i.slug === "sample-dhaka-fake-video") ?? incidents[0];

  return (
    <section id="map" aria-labelledby="map-title" className="khata-pad mx-auto max-w-[80rem] scroll-mt-16 pb-9 pt-5">
      <header className="max-w-[52rem] border-b-2 border-navy pb-4">
        <p className="flex items-center gap-2 text-[0.84rem] font-medium text-orange-ink">
          <span className="inline-flex items-center gap-1.5 bg-overprint px-2 py-[0.15rem] text-[0.72rem] text-sheet">
            <span className="size-1.5 rounded-full bg-sheet" aria-hidden />
            {d.front.live}
          </span>
          {d.front.watch}
        </p>
        <h1 id="map-title" className="mt-3 font-display text-[clamp(2rem,4vw,3.1rem)] font-normal leading-[1.1] tracking-[-0.015em] text-navy">
          {d.map.title}
        </h1>
        <p className="mt-3 text-[1.1rem] leading-[1.6] text-navy-soft">{d.map.sub}</p>
      </header>

      <div className="mt-8">
        <MapLayerSwitch lang={lang as Locale} d={d.map} incidents={incidents} stories={harmonyStories} initial={initial?.slug ?? ""}>
          <MapLayers />
        </MapLayerSwitch>
      </div>

      <div className="mt-8 grid gap-2 border-t border-dashed border-rule pt-4 text-[0.92rem] text-navy-soft sm:grid-cols-2 sm:gap-6">
        {hasSamples && (
          <p className="flex gap-2">
            <span className="stamp shrink-0 !border-[1.5px] !px-1.5 !py-0 text-[0.78rem] text-orange-ink">{d.map.sampleTag}</span>
            {d.map.sample}
          </p>
        )}
        <p className="flex gap-2">
          <ShieldCheck size={18} className="mt-0.5 shrink-0 text-teal" aria-hidden />
          {d.map.privacy}
        </p>
      </div>
      <p className="mt-3 text-[0.75rem] text-navy-soft/80">{d.map.attribution}</p>
    </section>
  );
}
