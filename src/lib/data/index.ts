// Data access layer. Public pages import from here, never from src/data/samples
// and never from Supabase directly, so the switch from fixtures to the database
// is one environment variable and not a sweep through every component.
//
// Reads go through a plain anon client with no cookies attached. That matters:
// a cookie-bound client would make every public page dynamic under Cache
// Components. Instead each getter is cached and tagged, and the admin's save
// actions revalidate the tags.

import { createClient } from "@supabase/supabase-js";
import { cacheLife, cacheTag } from "next/cache";
import {
  debunks as sampleDebunks,
  harmonyStories as sampleHarmony,
  incidents as sampleIncidents,
  opinions as sampleOpinions,
  posts as samplePosts,
  videos as sampleVideos,
  type Debunk,
  type HarmonyStory,
  type Incident,
  type Opinion,
  type Post,
  type Source,
  type Video,
} from "@/data/samples";
import { hasSupabase, SUPABASE_ANON_KEY, SUPABASE_URL } from "@/lib/supabase/env";
import type { FactCheckRow, IncidentRow, PostRow, SourceRow, Verification } from "@/lib/supabase/types";

export type { Debunk, HarmonyStory, Incident, Opinion, Post, Video };

/** Tags the admin revalidates after a save. */
export const TAGS = { incidents: "incidents", factChecks: "fact-checks", posts: "posts" } as const;

const db = () => createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: false } });

const month = (date: string | null) => (date ?? "").slice(0, 7);

const toSources = (rows: SourceRow[] | null | undefined): Source[] =>
  (rows ?? [])
    .slice()
    .sort((a, b) => a.sort - b.sort)
    .map((s) => ({ kind: s.kind, title_bn: s.title_bn, title_en: s.title_en, url: s.url ?? undefined, publisher: s.publisher ?? undefined }));

// ---------------------------------------------------------------- incidents

type IncidentJoined = IncidentRow & { incident_sources: SourceRow[] };

const toIncident = (r: IncidentJoined): Incident => ({
  slug: r.slug,
  district: r.district_code!, // getIncidents asks only for rows that have one
  month: month(r.occurred_on),
  verification: r.verification,
  title_bn: r.title_bn,
  title_en: r.title_en,
  summary_bn: r.summary_bn,
  summary_en: r.summary_en,
  sources: toSources(r.incident_sources),
  cover: r.cover_image ?? undefined,
  categories: r.categories,
  fatalities: r.fatalities ?? undefined,
  injured: r.injured ?? undefined,
  arrested: r.arrested ?? undefined,
  isSample: r.is_sample,
});

export async function getIncidents(): Promise<Incident[]> {
  "use cache";
  cacheTag(TAGS.incidents);
  cacheLife("hours");
  if (!hasSupabase) return sampleIncidents;

  const { data } = await db()
    .from("incidents")
    .select("*, incident_sources(*)")
    .eq("kind", "incident")
    .eq("status", "published")
    // Everything here is pinned to the map. A row without a district used to
    // fall back to Dhaka, which puts a real event in a place it did not happen.
    .not("district_code", "is", null)
    .order("occurred_on", { ascending: false });
  return (data ?? []).map((r) => toIncident(r as IncidentJoined));
}

export async function getHarmonyStories(): Promise<HarmonyStory[]> {
  "use cache";
  cacheTag(TAGS.incidents);
  cacheLife("hours");
  if (!hasSupabase) return sampleHarmony;

  const { data } = await db()
    .from("incidents")
    .select("*")
    .eq("kind", "harmony")
    .eq("status", "published")
    .order("occurred_on", { ascending: false });
  return (data ?? []).map((r: IncidentRow) => ({
    slug: r.slug,
    district: r.district_code ?? "dhaka",
    month: month(r.occurred_on),
    title_bn: r.title_bn,
    title_en: r.title_en,
    summary_bn: r.summary_bn,
    summary_en: r.summary_en,
    kind_bn: "সম্প্রীতি",
    kind_en: "Harmony",
    isSample: r.is_sample,
  }));
}

// ---------------------------------------------------------------- fact-checks

export async function getDebunks(): Promise<Debunk[]> {
  "use cache";
  cacheTag(TAGS.factChecks);
  cacheLife("hours");
  if (!hasSupabase) return sampleDebunks;

  const { data } = await db()
    .from("fact_checks")
    .select("*")
    .eq("status", "published")
    .order("occurred_on", { ascending: false });
  return (data ?? []).map((r: FactCheckRow) => ({
    slug: r.slug,
    theme: (r.tags[0] ?? "verify") as Debunk["theme"],
    month: month(r.occurred_on),
    verdict: (r.verdict === "unverified" ? "context" : r.verdict) as Debunk["verdict"],
    platform: r.platform ?? "facebook",
    claim_bn: r.claim_bn,
    claim_en: r.claim_en,
    finding_bn: r.finding_bn,
    finding_en: r.finding_en,
    isSample: true as const,
  }));
}

const POST_KIND: Record<string, [string, string]> = {
  guide: ["নির্দেশিকা", "Guide"],
  article: ["প্রবন্ধ", "Article"],
  blog: ["ব্লগ", "Blog"],
  opinion: ["মতামত", "Opinion"],
  video: ["ভিডিও", "Video"],
};

// ---------------------------------------------------------------- front

/**
 * One story on the front page. Incidents, harmony stories, posts and
 * fact-checks can all hold a slot, so this is a flat shape the grid renders
 * without caring which table it came from. `path` is language-agnostic; the
 * caller prefixes the locale.
 */
export type Lead = {
  kind: "incident" | "post" | "fact_check";
  slot: number;
  slug: string;
  path: string;
  title_bn: string;
  title_en: string;
  summary_bn: string;
  summary_en: string;
  cover: string | null;
  /** The kicker line: a verification state where there is one, else a label. */
  verification?: Verification;
  kicker_bn: string;
  kicker_en: string;
  /** Incidents only. */
  district?: string;
  month?: string;
  /** Posts only. */
  minutes?: number;
  isSample: boolean;
};

const postPath = (type: PostRow["type"]) =>
  type === "opinion" ? "/opinion" : type === "video" ? "/videos" : "/articles";

const VERDICT_BN: Record<string, [string, string]> = {
  true: ["সত্য", "True"],
  false: ["ভুয়া", "False"],
  misleading: ["বিভ্রান্তিকর", "Misleading"],
  context: ["প্রেক্ষাপট দরকার", "Needs context"],
  unverified: ["অযাচাইকৃত", "Unverified"],
};

/** Fact-check verdicts reuse the map's four inks, so a reader sees one language of colour. */
const VERDICT_AS_VERIFICATION: Record<string, Verification> = {
  true: "verified",
  false: "false",
  misleading: "misleading",
  context: "awaiting",
  unverified: "awaiting",
};

/**
 * The four front-page slots in order, among published rows only — a draft may
 * hold a slot while an editor lines tomorrow's page up, and the grid simply
 * does not see it. Fewer than four is normal; the grid fills the rest itself.
 */
export async function getFront(): Promise<Lead[]> {
  "use cache";
  cacheTag(TAGS.incidents);
  cacheTag(TAGS.posts);
  cacheTag(TAGS.factChecks);
  cacheLife("hours");
  if (!hasSupabase) return [];

  const client = db();
  const pinned = (table: string) =>
    client.from(table).select("*").eq("status", "published").not("lead_order", "is", null).order("lead_order");

  const [incidents, posts, factChecks] = await Promise.all([
    pinned("incidents"),
    pinned("posts"),
    pinned("fact_checks"),
  ]);

  const out: Lead[] = [];

  for (const r of (incidents.data ?? []) as (IncidentRow & { lead_order: number })[]) {
    const harmony = r.kind === "harmony";
    out.push({
      kind: "incident",
      slot: r.lead_order,
      slug: r.slug,
      path: `/incidents/${r.slug}`,
      title_bn: r.title_bn,
      title_en: r.title_en,
      summary_bn: r.summary_bn,
      summary_en: r.summary_en,
      cover: r.cover_image,
      verification: harmony ? undefined : r.verification,
      kicker_bn: harmony ? "সম্প্রীতি" : "",
      kicker_en: harmony ? "Harmony" : "",
      district: r.district_code ?? "dhaka",
      month: month(r.occurred_on),
      isSample: r.is_sample,
    });
  }

  for (const r of (posts.data ?? []) as (PostRow & { lead_order: number })[]) {
    out.push({
      kind: "post",
      slot: r.lead_order,
      slug: r.slug,
      path: `${postPath(r.type)}/${r.slug}`,
      title_bn: r.title_bn,
      title_en: r.title_en,
      summary_bn: r.excerpt_bn,
      summary_en: r.excerpt_en,
      cover: r.cover_image,
      kicker_bn: POST_KIND[r.type]?.[0] ?? "প্রবন্ধ",
      kicker_en: POST_KIND[r.type]?.[1] ?? "Article",
      minutes: r.read_minutes ?? 4,
      isSample: false,
    });
  }

  for (const r of (factChecks.data ?? []) as (FactCheckRow & { lead_order: number })[]) {
    out.push({
      kind: "fact_check",
      slot: r.lead_order,
      slug: r.slug,
      // A fact-check leads with the claim; the finding is its summary.
      path: `/fact-checks/${r.slug}`,
      title_bn: r.claim_bn,
      title_en: r.claim_en,
      summary_bn: r.finding_bn,
      summary_en: r.finding_en,
      cover: r.cover_image,
      verification: VERDICT_AS_VERIFICATION[r.verdict] ?? "awaiting",
      kicker_bn: VERDICT_BN[r.verdict]?.[0] ?? "ফ্যাক্ট-চেক",
      kicker_en: VERDICT_BN[r.verdict]?.[1] ?? "Fact-check",
      month: month(r.occurred_on),
      isSample: false,
    });
  }

  // The slot numbers are unique by convention across three tables, not by a
  // constraint, so sort rather than trust the order the queries came back in.
  return out.sort((a, b) => a.slot - b.slot).slice(0, 4);
}

// ---------------------------------------------------------------- posts

export async function getPosts(): Promise<Post[]> {
  "use cache";
  cacheTag(TAGS.posts);
  cacheLife("hours");
  if (!hasSupabase) return samplePosts;

  const { data } = await db()
    .from("posts")
    .select("*")
    .in("type", ["blog", "article", "guide"])
    .eq("status", "published")
    .order("published_at", { ascending: false });
  return (data ?? []).map((r: PostRow) => ({
    slug: r.slug,
    kind_bn: POST_KIND[r.type]?.[0] ?? "প্রবন্ধ",
    kind_en: POST_KIND[r.type]?.[1] ?? "Article",
    title_bn: r.title_bn,
    title_en: r.title_en,
    minutes: r.read_minutes ?? 4,
  }));
}

export async function getOpinions(): Promise<Opinion[]> {
  "use cache";
  cacheTag(TAGS.posts);
  cacheLife("hours");
  if (!hasSupabase) return sampleOpinions;

  const { data } = await db()
    .from("posts")
    .select("*")
    .eq("type", "opinion")
    .eq("status", "published")
    .order("published_at", { ascending: false });
  return (data ?? []).map((r: PostRow) => ({
    slug: r.slug,
    author_bn: r.author_name ?? "",
    author_en: r.author_name ?? "",
    role_bn: r.author_role_bn ?? "",
    role_en: r.author_role_en ?? "",
    portrait: "",
    art: r.cover_image ?? "",
    title_bn: r.title_bn,
    title_en: r.title_en,
    dek_bn: r.excerpt_bn,
    dek_en: r.excerpt_en,
    isSample: true as const,
  }));
}

export async function getVideos(): Promise<Video[]> {
  "use cache";
  cacheTag(TAGS.posts);
  cacheLife("hours");
  if (!hasSupabase) return sampleVideos;

  const { data } = await db()
    .from("posts")
    .select("*")
    .eq("type", "video")
    .eq("status", "published")
    .order("published_at", { ascending: false });
  return (data ?? []).map((r: PostRow) => ({
    slug: r.slug,
    platform: r.video_platform ?? "youtube",
    url: r.video_url ?? "#",
    thumb: r.cover_image ?? "",
    seconds: r.video_seconds ?? 60,
    title_bn: r.title_bn,
    title_en: r.title_en,
    isSample: true as const,
  }));
}
