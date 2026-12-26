import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import meta from "@/data/bd-meta.json";
import { href, monthFmt, numberFmt, t, type Locale } from "@/lib/i18n";
import type { Dict } from "@/i18n/dict";
import type { Incident, HarmonyStory, Post, Verification } from "@/data/samples";
import type { Lead } from "@/lib/data";
import { RailMap } from "./rail-map";

type Meta = { districts: { id: string; bn: string; en: string; cx: number; cy: number }[] };
const districts = (meta as Meta).districts;
const districtName = (id: string, lang: Locale) => {
  const d = districts.find((x) => x.id === id);
  return d ? (lang === "bn" ? d.bn : d.en) : id;
};
const monthLabel = (month: string, lang: Locale) => monthFmt(lang).format(new Date(`${month}-01T00:00:00Z`));

export const STATUS_CLASS: Record<Verification, { text: string; bg: string; pin: string }> = {
  verified: { text: "text-teal", bg: "bg-teal", pin: "var(--color-teal)" },
  awaiting: { text: "text-gold", bg: "bg-gold", pin: "var(--color-gold)" },
  false: { text: "text-overprint", bg: "bg-overprint", pin: "var(--color-overprint)" },
  misleading: { text: "text-orange", bg: "bg-orange", pin: "var(--color-orange)" },
};

/** Small kicker line: an optional status dot plus a short label. */
export function Kicker({ label, dot }: { label: string; dot?: Verification }) {
  const c = dot ? STATUS_CLASS[dot] : null;
  return (
    <span className={`inline-flex items-center gap-2 text-[0.8rem] font-medium ${c ? c.text : "text-orange-ink"}`}>
      {c && <span className={`size-1.5 rounded-full ${c.bg}`} aria-hidden />}
      {label}
    </span>
  );
}

type Story = {
  key: string;
  to: string;
  art: string;
  kicker: string;
  status?: Verification;
  title: string;
  meta: string;
};

/** One story: picture above, kicker, headline, meta. */
function StoryCard({ s }: { s: Story }) {
  return (
    <article className="settle">
      <Link href={s.to} className="group block no-underline">
        <div className="relative aspect-[16/10] overflow-hidden bg-sheet-2">
          <Image
            src={s.art}
            alt=""
            fill
            sizes="(min-width:1024px) 18rem, (min-width:640px) 33vw, 50vw"
            className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
          />
        </div>
        <div className="mt-2.5 sm:mt-3">
          <Kicker label={s.kicker} dot={s.status} />
          <h3 className="mt-1.5 font-display text-[1rem] font-normal leading-[1.3] text-navy transition-colors group-hover:text-teal sm:text-[1.12rem] sm:leading-[1.25]">
            {s.title}
          </h3>
          <p className="mt-1.5 text-[0.78rem] text-navy-soft sm:text-[0.84rem]">{s.meta}</p>
        </div>
      </Link>
    </article>
  );
}

/** Right rail: the map, and nothing else — it links through to every incident. */
function IncidentWatch({ lang, d, incidents }: { lang: Locale; d: Dict; incidents: Incident[] }) {
  const nf = numberFmt(lang);
  const legend = (["verified", "awaiting", "false", "misleading"] as Verification[]).map((v) => ({
    v,
    label: d.map.status[v],
  }));
  return (
    <aside aria-labelledby="watch-title" className="lg:sticky lg:top-24">
      <div className="flex items-baseline justify-between gap-3 border-b-2 border-navy pb-2">
        <h2 id="watch-title" className="font-display text-[1.3rem] font-normal text-navy">
          {d.front.watch}
        </h2>
        <span className="inline-flex items-center gap-1.5 bg-overprint px-2 py-[0.15rem] text-[0.72rem] font-medium text-sheet">
          <span className="size-1.5 rounded-full bg-sheet" aria-hidden />
          {d.front.live}
        </span>
      </div>

      <Link href={href(lang, "/incidents")} className="group mt-3 block border border-rule p-3 no-underline">
        <RailMap pins={incidents} label={d.map.mapView} />
        <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
          {legend.map((l) => (
            <li key={l.v} className="flex items-center gap-1.5 text-[0.72rem] text-navy-soft">
              <span className={`size-1.5 rounded-full ${STATUS_CLASS[l.v].bg}`} aria-hidden />
              {l.label}
            </li>
          ))}
        </ul>
      </Link>

      <div className="mt-2.5 flex items-baseline justify-between gap-3">
        <Link
          href={href(lang, "/incidents")}
          className="inline-flex items-center gap-2 border-b-2 border-orange pb-0.5 text-[0.95rem] text-navy no-underline transition-colors hover:text-orange"
        >
          {d.front.allIncidents} <ArrowRight size={16} aria-hidden />
        </Link>
        <span className="text-[0.84rem] text-navy-soft">{nf.format(incidents.length)}</span>
      </div>
      <p className="mt-2 text-[0.78rem] leading-[1.5] text-navy-soft">{d.map.privacy}</p>
    </aside>
  );
}

/**
 * Front page: one admin-featured lead, three featured stories under it,
 * Incident Watch map in the right rail. Stacks to one column on phones.
 */
/** The kicker line: a verdict or verification state where there is one, else the kind. */
function kickerOf(l: Lead, d: Dict, lang: Locale): string {
  if (l.kind === "incident" && l.verification) return d.map.status[l.verification];
  const own = lang === "bn" ? l.kicker_bn : l.kicker_en;
  return own || (l.verification ? d.map.status[l.verification] : "");
}

/** District and month for anything dated to a place, reading time for a post. */
function metaOf(l: Lead, d: Dict, lang: Locale): string {
  if (l.district && l.month) return `${districtName(l.district, lang)} · ${monthLabel(l.month, lang)}`;
  if (l.month) return monthLabel(l.month, lang);
  return `${numberFmt(lang).format(l.minutes ?? 4)} ${d.front.minutes}`;
}

/** A real incident with no cover gets the plain map, never a staged or cheerful scene. */
function artOf(l: Lead, fallback: string): string {
  return l.cover || (l.kind === "incident" && !l.isSample ? "/art/faiths-map.webp" : fallback);
}

/** A fixture row standing in for an empty slot. */
function toLead(src: Incident | HarmonyStory | Post, slot: number): Lead {
  const placed = "district" in src ? src : null;
  const post = "minutes" in src ? src : null;
  const harmony = "kind_bn" in src ? src : null;
  return {
    kind: post ? "post" : "incident",
    slot,
    slug: src.slug,
    path: post ? `/articles/${src.slug}` : `/incidents/${src.slug}`,
    title_bn: src.title_bn,
    title_en: src.title_en,
    summary_bn: "summary_bn" in src ? src.summary_bn : "",
    summary_en: "summary_en" in src ? src.summary_en : "",
    cover: null,
    verification: "verification" in src ? src.verification : undefined,
    kicker_bn: harmony?.kind_bn ?? post?.kind_bn ?? "",
    kicker_en: harmony?.kind_en ?? post?.kind_en ?? "",
    district: placed?.district,
    month: placed?.month,
    minutes: post?.minutes,
    isSample: "isSample" in src ? Boolean(src.isSample) : false,
  };
}

/** The campaigns card the template used to pin. Now only a fallback. */
function campaignLead(lang: Locale, d: Dict, slot: number): Lead {
  return {
    kind: "post",
    slot,
    slug: "campaigns",
    path: "/campaigns",
    title_bn: d.campaign.title,
    title_en: d.campaign.title,
    summary_bn: "",
    summary_en: "",
    cover: "/art/reel-youth.webp",
    kicker_bn: d.nav.campaigns,
    kicker_en: d.nav.campaigns,
    isSample: false,
  };
}

export function FrontGrid({
  lang,
  d,
  incidents,
  stories,
  posts,
  front = [],
}: {
  lang: Locale;
  d: Dict;
  incidents: Incident[];
  stories: HarmonyStory[];
  posts: Post[];
  /** The four slots, in order, as set in the admin. Short or empty is fine. */
  front?: Lead[];
}) {
  // Until editors have filled the page, each empty slot falls back to what the
  // template used to hard-code, so the front page is never blank or short.
  const fallbacks: Lead[] = [
    incidents[0] ?? posts[1],
    stories[0] ?? incidents[1] ?? posts[2],
    posts[0],
  ].map((src, i) => (src ? toLead(src, i + 1) : campaignLead(lang, d, i + 1)));
  fallbacks.push(campaignLead(lang, d, 4));
  const slots: Lead[] = [1, 2, 3, 4].map(
    (n) => front.find((f) => f.slot === n) ?? fallbacks[n - 1],
  );
  const [lead, ...cards] = slots;

  const leadHref = href(lang, lead.path);
  const leadKicker = kickerOf(lead, d, lang);
  const leadMeta = metaOf(lead, d, lang);

  const three: Story[] = cards.map((c) => ({
    key: `${c.kind}-${c.slug}`,
    to: href(lang, c.path),
    art: artOf(c, "/art/resources-reading.webp"),
    kicker: kickerOf(c, d, lang),
    status: c.verification,
    title: t(c, "title", lang),
    meta: metaOf(c, d, lang),
  }));

  return (
    <section aria-label={d.front.sectionLabel} className="pt-4 pb-6 lg:pt-5 lg:pb-7">
      <div className="khata-pad mx-auto grid max-w-[80rem] gap-8 lg:grid-cols-[minmax(0,1fr)_20.5rem] lg:gap-8">
        <main>
          {/* lead: picture left, headline and dek right (one column on phones) */}
          <article className="settle grid gap-4 sm:grid-cols-[minmax(0,1.22fr)_minmax(0,1fr)] sm:items-stretch sm:gap-6">
            <Link href={leadHref} className="group block no-underline sm:order-1">
              {/* scale-[1.07] is what gives the drift room: the picture is a
                  little bigger than its crop, so it can move without baring an edge. */}
              <div data-parallax className="relative aspect-[16/11] overflow-hidden bg-sheet-2">
                <Image
                  src={artOf(lead, "/art/fact-mock-photo.webp")}
                  alt=""
                  fill
                  priority
                  sizes="(min-width:1024px) 34rem, 100vw"
                  className="scale-[1.07] object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.1]"
                />
              </div>
            </Link>
            {/* the picture keeps its ratio; the text fits inside that height and the meta line sits on its bottom edge */}
            <div data-stagger className="flex flex-col sm:order-2 sm:h-full">
              <Kicker label={leadKicker} dot={lead.verification} />
              <h1 className="mt-2 font-display text-[clamp(1.85rem,3.4vw,2.7rem)] font-normal leading-[1.12] tracking-[-0.015em] text-navy">
                <Link href={leadHref} className="no-underline transition-colors hover:text-teal">
                  {t(lead, "title", lang)}
                </Link>
              </h1>
              <p className="mt-2.5 line-clamp-4 max-w-[48ch] text-[1.02rem] leading-[1.6] text-navy-soft">{t(lead, "summary", lang)}</p>
              <p className="mt-2.5 flex flex-wrap items-center gap-2 pt-1 text-[0.85rem] text-navy-soft sm:mt-auto">
                <span>{leadMeta}</span>
                {lead.isSample && (
                  <span className="stamp !border-[1.5px] !px-1.5 !py-0 text-[0.72rem] text-orange-ink">{d.map.sampleTag}</span>
                )}
              </p>
            </div>
          </article>

          {/* three featured, on the same baseline */}
          <span data-rule-draw aria-hidden className="mt-6 block h-px bg-rule sm:mt-7" />
          <div className="grid grid-cols-2 gap-x-4 gap-y-6 pt-5 sm:grid-cols-3 sm:gap-6 sm:pt-6" data-stagger>
            {three.map((s) => (
              <StoryCard key={s.key} s={s} />
            ))}
          </div>
        </main>

        <IncidentWatch lang={lang} d={d} incidents={incidents} />
      </div>
    </section>
  );
}
