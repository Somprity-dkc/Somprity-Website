// Where each kind of content lives in the admin.
//
// The nav mirrors the public site, not the tables: articles, opinion and video
// are all rows of `posts`, and harmony stories are rows of `incidents`, but an
// editor thinks in sections. One map, so a save, a delete, a cancel link and
// the sidebar all agree on where a story belongs.

import type { PostRow } from "@/lib/supabase/types";

export const POST_SECTION: Record<string, string> = {
  article: "/admin/articles",
  guide: "/admin/articles",
  blog: "/admin/articles",
  opinion: "/admin/opinion",
  video: "/admin/videos",
};

export const postSection = (type: string | null | undefined) => POST_SECTION[type ?? ""] ?? "/admin/articles";

export const incidentSection = (kind: string | null | undefined) =>
  kind === "harmony" ? "/admin/harmony" : "/admin/incidents";

export const POST_TITLE: Record<string, string> = {
  article: "আর্টিকেল",
  guide: "নির্দেশিকা",
  blog: "ব্লগ",
  opinion: "মতামত",
  video: "ভিডিও",
};

export const isPostType = (v: string): v is PostRow["type"] =>
  v === "article" || v === "guide" || v === "blog" || v === "opinion" || v === "video";
