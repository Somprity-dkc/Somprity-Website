import type { Metadata } from "next";
import { href, type Locale } from "./i18n";

/**
 * One place that knows the site's address and how a page describes itself to
 * a search engine. Everything here is plain data: no Supabase, no cookies, so
 * it can be used from a cached page without forcing it dynamic.
 */

export const SITE_URL = (process.env.SITE_URL ?? "https://somprity.com").replace(/\/$/, "");

export const SITE_NAME = { bn: "সম্প্রীতি", en: "Somprity" } as const;

export const absolute = (path: string) => `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;

/**
 * The canonical URL and every language this page exists in.
 *
 * The root layout used to declare `{ bn: "/", en: "/en" }` for the whole site,
 * which told Google that the English alternate of every page was the English
 * *homepage*. Each page has to name its own pair, so the pair is built from
 * the page's own path.
 *
 * `x-default` points at the Bangla page: it is the site's own language and
 * what a reader with no matching preference should land on.
 */
export function alternates(lang: Locale, path: string): Metadata["alternates"] {
  return {
    canonical: absolute(href(lang, path)),
    languages: {
      bn: absolute(href("bn", path)),
      en: absolute(href("en", path)),
      "x-default": absolute(href("bn", path)),
    },
  };
}

/**
 * Metadata for a page: title, description, canonical, hreflang and the social
 * card, from one call. `title` is the page's own; the layout's template adds
 * the site name.
 */
export function pageMeta({
  lang,
  path,
  title,
  description,
  image,
  type = "website",
  published,
}: {
  lang: Locale;
  path: string;
  title: string;
  description: string;
  image?: string;
  type?: "website" | "article";
  published?: string;
}): Metadata {
  const url = absolute(href(lang, path));
  const card = absolute(image ?? "/art/faiths-map.webp");

  return {
    title,
    description,
    alternates: alternates(lang, path),
    openGraph: {
      type,
      url,
      title,
      description,
      siteName: SITE_NAME[lang],
      locale: lang === "bn" ? "bn_BD" : "en_GB",
      images: [card],
      ...(published ? { publishedTime: published } : {}),
    },
    twitter: { card: "summary_large_image", title, description, images: [card] },
  };
}

/** A month string such as `2026-06` as an ISO date, for sitemaps and article dates. */
export const monthToIso = (month?: string | null) =>
  month && /^\d{4}-\d{2}$/.test(month) ? `${month}-01T00:00:00.000Z` : undefined;
