"use client";

import { useMemo, useState, type ReactNode } from "react";
import { ShieldAlert, Sparkles } from "lucide-react";
import type { HarmonyStory, Incident } from "@/data/samples";
import type { Locale } from "@/lib/i18n";
import type { Dict } from "@/i18n/dict";
import { InkMap } from "@/components/map/ink-map";

/** Switches the single InkMap engine between Incident Watch and warm Harmony Stories (identical interactivity, distinct palette). */
export function MapLayerSwitch({
  lang,
  d,
  incidents,
  stories,
  initial,
  children,
}: {
  lang: Locale;
  d: Dict["map"];
  incidents: Incident[];
  stories: HarmonyStory[];
  initial: string;
  children: ReactNode;
}) {
  const [layer, setLayer] = useState<"incidents" | "harmony">("incidents");
  const bn = lang === "bn";

  const harmonyAsIncidents = useMemo<Incident[]>(
    () =>
      stories.map((s) => ({
        slug: s.slug,
        district: s.district,
        month: s.month,
        verification: "verified",
        title_bn: s.title_bn,
        title_en: s.title_en,
        summary_bn: s.summary_bn,
        summary_en: s.summary_en,
        sources: [{ kind: "news", title_bn: s.kind_bn, title_en: s.kind_en }],
        isSample: s.isSample,
      })),
    [stories],
  );

  const harmonyDict = useMemo<Dict["map"]>(
    () => ({
      ...d,
      title: bn ? "সম্প্রীতির গল্প" : "Harmony Stories",
      incidents: bn ? "টি গল্প" : "stories",
      tour: bn ? "সব গল্প একে একে দেখুন" : "Tour all stories",
      status: {
        ...d.status,
        verified: bn ? "সম্প্রীতির গল্প" : "Harmony",
      },
    }),
    [d, bn],
  );

  return (
    <div>
      {/* top layer switcher: Incidents <-> Harmony Stories */}
      {/* with no harmony story published there is nothing to switch to */}
      <div className={stories.length ? "mb-5 flex flex-wrap items-center gap-3" : "hidden"}>
        <div role="tablist" aria-label={bn ? "মানচিত্রের স্তর" : "Map layer"} className="inline-flex rounded-full border border-rule bg-sheet p-1 shadow-sm">
          <button
            type="button"
            role="tab"
            aria-selected={layer === "incidents"}
            onClick={() => setLayer("incidents")}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-[0.92rem] font-semibold transition-colors ${
              layer === "incidents" ? "bg-navy text-sheet" : "text-navy-soft hover:text-navy"
            }`}
          >
            <ShieldAlert size={15} aria-hidden />
            {bn ? "ঘটনা" : "Incidents"}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={layer === "harmony"}
            onClick={() => setLayer("harmony")}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-[0.92rem] font-semibold transition-colors ${
              layer === "harmony" ? "bg-[#b08a2a] text-sheet" : "text-navy-soft hover:text-navy"
            }`}
          >
            <Sparkles size={15} aria-hidden />
            {bn ? "সম্প্রীতির গল্প" : "Harmony stories"}
          </button>
        </div>
      </div>

      {layer === "incidents" ? (
        <InkMap key="incidents" lang={lang} d={d} incidents={incidents} initial={initial} tone="incidents">
          {children}
        </InkMap>
      ) : (
        <InkMap key="harmony" lang={lang} d={harmonyDict} incidents={harmonyAsIncidents} initial={stories[0]?.slug ?? ""} tone="harmony">
          {children}
        </InkMap>
      )}
    </div>
  );
}
