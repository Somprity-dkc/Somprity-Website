import type { MetadataRoute } from "next";
import { getDebunks, getIncidents, getOpinions, getPosts, getVideos } from "@/lib/data";
import { href } from "@/lib/i18n";
import { absolute, monthToIso } from "@/lib/seo";

/**
 * Every public URL, in both languages, with each entry naming its own
 * alternate. Without this file Google had no list of the site's pages at all.
 *
 * The admin is absent on purpose, and so is anything behind a login.
 */

// Sections and standing pages. Priority is relative, and only within this
// site: the front page first, then the sections a reader comes for.
// /resources is deliberately absent: it renders the same posts as /articles
// and carries noindex until it has material of its own. Listing a noindexed
// page in a sitemap is a contradiction a crawler reports as an error.
const STATIC: Array<{ path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] }> = [
  { path: "/", priority: 1, changeFrequency: "daily" },
  { path: "/incidents", priority: 0.9, changeFrequency: "daily" },
  { path: "/fact-checks", priority: 0.9, changeFrequency: "daily" },
  { path: "/articles", priority: 0.8, changeFrequency: "weekly" },
  { path: "/opinion", priority: 0.7, changeFrequency: "weekly" },
  { path: "/videos", priority: 0.7, changeFrequency: "weekly" },
  { path: "/faith-facts", priority: 0.7, changeFrequency: "weekly" },
  { path: "/campaigns", priority: 0.6, changeFrequency: "monthly" },
  { path: "/about", priority: 0.5, changeFrequency: "monthly" },
  { path: "/methodology", priority: 0.5, changeFrequency: "monthly" },
  { path: "/contact", priority: 0.4, changeFrequency: "monthly" },
  { path: "/privacy", priority: 0.3, changeFrequency: "yearly" },
];

/** One path becomes two entries — Bangla and English — each naming the other. */
function entry(
  path: string,
  opts: { priority: number; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"]; lastModified?: string },
): MetadataRoute.Sitemap {
  const languages = { bn: absolute(href("bn", path)), en: absolute(href("en", path)) };
  return (["bn", "en"] as const).map((lang) => ({
    url: absolute(href(lang, path)),
    lastModified: opts.lastModified ? new Date(opts.lastModified) : new Date(),
    changeFrequency: opts.changeFrequency,
    priority: opts.priority,
    alternates: { languages },
  }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [incidents, debunks, posts, opinions, videos] = await Promise.all([
    getIncidents(),
    getDebunks(),
    getPosts(),
    getOpinions(),
    getVideos(),
  ]);

  return [
    ...STATIC.flatMap((s) => entry(s.path, { priority: s.priority, changeFrequency: s.changeFrequency })),
    ...incidents.flatMap((i) =>
      entry(`/incidents/${i.slug}`, { priority: 0.7, changeFrequency: "monthly", lastModified: monthToIso(i.month) }),
    ),
    ...debunks.flatMap((d) =>
      entry(`/fact-checks/${d.slug}`, { priority: 0.8, changeFrequency: "monthly", lastModified: monthToIso(d.month) }),
    ),
    ...posts.flatMap((p) => entry(`/articles/${p.slug}`, { priority: 0.7, changeFrequency: "monthly" })),
    ...opinions.flatMap((o) => entry(`/opinion/${o.slug}`, { priority: 0.6, changeFrequency: "monthly" })),
    ...videos.flatMap((v) => entry(`/videos/${v.slug}`, { priority: 0.6, changeFrequency: "monthly" })),
  ];
}
