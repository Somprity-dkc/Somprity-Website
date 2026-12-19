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
import type { FactCheckRow, IncidentRow, PostRow, SourceRow } from "@/lib/supabase/types";

export type { Debunk, HarmonyStory, Incident, Opinion, Post, Video };

/** Tags the admin revalidates after a save. */
export const TAGS = { incidents: "incidents", factChecks: "fact-checks", posts: "posts" } as const;

const db = () => createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: false } });

const month = (date: string | null) => (date ?? "").slice(0, 7);

const toSources = (rows: SourceRow[] | null | undefined): Source[] =>
  (rows ?? [])
    .slice()
    .sort((a, b) => a.sort - b.sort)
    .map((s) => ({ kind: s.kind, title_bn: s.title_bn, title_en: s.title_en, url: s.url ?? undefined }));

// ---------------------------------------------------------------- incidents

type IncidentJoined = IncidentRow & { incident_sources: SourceRow[] };

const toIncident = (r: IncidentJoined): Incident => ({
  slug: r.slug,
  district: r.district_code ?? "dhaka",
  month: month(r.occurred_on),
  verification: r.verification,
  title_bn: r.title_bn,
  title_en: r.title_en,
  summary_bn: r.summary_bn,
  summary_en: r.summary_en,
  sources: toSources(r.incident_sources),
  isSample: true,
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
    isSample: true as const,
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

// ---------------------------------------------------------------- posts

const POST_KIND: Record<string, [string, string]> = {
  guide: ["নির্দেশিকা", "Guide"],
  article: ["প্রবন্ধ", "Article"],
  blog: ["ব্লগ", "Blog"],
};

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
