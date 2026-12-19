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

// ---------------------------------------------------------------- lead

/**
 * The story pinned to the top of the home page. Either kind can hold the slot,
 * so this is a flat shape the front grid can render without caring which table
 * it came from. `path` is language-agnostic; the caller prefixes the locale.
 */
export type Lead = {
  kind: "incident" | "post";
  slug: string;
  path: string;
  title_bn: string;
  title_en: string;
  summary_bn: string;
  summary_en: string;
  cover: string | null;
  /** Incidents only — drives the status dot and its label. */
  verification?: Verification;
  /** Incidents only. */
  district?: string;
  month?: string;
  /** Posts only. */
  kind_bn?: string;
  kind_en?: string;
  minutes?: number;
  isSample: boolean;
};

const postPath = (type: PostRow["type"]) =>
  type === "opinion" ? "/opinion" : type === "video" ? "/videos" : "/articles";

/**
 * Slot 1 across both tables, or null when nothing is pinned — in which case the
 * front grid keeps its own fallback and the page still renders.
 */
export async function getLead(): Promise<Lead | null> {
  "use cache";
  cacheTag(TAGS.incidents);
  cacheTag(TAGS.posts);
  cacheLife("hours");
  if (!hasSupabase) return null;

  const client = db();
  const [incidents, posts] = await Promise.all([
    client
      .from("incidents")
      .select("*")
      .eq("status", "published")
      .not("lead_order", "is", null)
      .order("lead_order")
      .limit(1),
    client
      .from("posts")
      .select("*")
      .eq("status", "published")
      .not("lead_order", "is", null)
      .order("lead_order")
      .limit(1),
  ]);

  const incident = (incidents.data ?? [])[0] as (IncidentRow & { lead_order: number }) | undefined;
  const post = (posts.data ?? [])[0] as (PostRow & { lead_order: number }) | undefined;

  // Both tables share one sequence, so the lower slot number wins outright.
  const pickPost = post && (!incident || post.lead_order < incident.lead_order);

  if (pickPost && post) {
    return {
      kind: "post",
      slug: post.slug,
      path: `${postPath(post.type)}/${post.slug}`,
      title_bn: post.title_bn,
      title_en: post.title_en,
      summary_bn: post.excerpt_bn,
      summary_en: post.excerpt_en,
      cover: post.cover_image,
      kind_bn: POST_KIND[post.type]?.[0] ?? "প্রবন্ধ",
      kind_en: POST_KIND[post.type]?.[1] ?? "Article",
      minutes: post.read_minutes ?? 4,
      isSample: false,
    };
  }
  if (!incident) return null;
  return {
    kind: "incident",
    slug: incident.slug,
    path: `/incidents/${incident.slug}`,
    title_bn: incident.title_bn,
    title_en: incident.title_en,
    summary_bn: incident.summary_bn,
    summary_en: incident.summary_en,
    cover: incident.cover_image,
    verification: incident.verification,
    district: incident.district_code ?? "dhaka",
    month: month(incident.occurred_on),
    isSample: incident.is_sample,
  };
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
