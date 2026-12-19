"use server";

import { redirect } from "next/navigation";
import { revalidatePath, revalidateTag } from "next/cache";
import { requireEditor } from "@/lib/admin/session";
import { TAGS } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
import { textToBlocks } from "@/lib/admin/blocks";
import { applyLead } from "@/lib/admin/lead";
import { postSection } from "@/lib/admin/sections";
import type { SaveState } from "../incidents/actions";

export type { SaveState };

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const num = (f: FormData, k: string) => {
  const v = Number(str(f, k));
  return Number.isFinite(v) && v > 0 ? Math.round(v) : null;
};

export async function savePost(_prev: SaveState, form: FormData): Promise<SaveState> {
  const profile = await requireEditor();
  const supabase = await createClient();

  const id = str(form, "id");
  const slug = str(form, "slug");
  const title_bn = str(form, "title_bn");
  if (!slug) return { error: "স্লাগ দিন।" };
  if (!title_bn) return { error: "বাংলা শিরোনাম দিন।" };

  const status = str(form, "status") === "published" ? "published" : "draft";

  const row = {
    slug,
    type: str(form, "type") || "article",
    title_bn,
    title_en: str(form, "title_en"),
    excerpt_bn: str(form, "excerpt_bn"),
    excerpt_en: str(form, "excerpt_en"),
    body_bn: textToBlocks(String(form.get("body_bn") ?? "")),
    body_en: textToBlocks(String(form.get("body_en") ?? "")),
    cover_image: str(form, "cover_image") || null,
    author_name: str(form, "author_name") || null,
    author_role_bn: str(form, "author_role_bn") || null,
    author_role_en: str(form, "author_role_en") || null,
    read_minutes: num(form, "read_minutes"),
    video_url: str(form, "video_url") || null,
    video_platform: str(form, "video_platform") || null,
    video_seconds: num(form, "video_seconds"),
    tags: str(form, "tags")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean),
    status,
    published_at: status === "published" ? new Date().toISOString() : null,
  };

  let postId = id;
  // Read the slot before the update, so the lead call below knows whether this
  // row is already in the rotation.
  const before = id
    ? (await supabase.from("posts").select("is_lead, lead_order").eq("id", id).single()).data
    : null;

  if (id) {
    const { error } = await supabase.from("posts").update(row).eq("id", id);
    if (error) return { error: error.message };
  } else {
    const { data, error } = await supabase
      .from("posts")
      .insert({ ...row, created_by: profile.id })
      .select("id")
      .single();
    if (error) return { error: error.message };
    postId = data.id;
  }

  const leadError = await applyLead(supabase, "post", postId, form.get("is_lead") === "on", before);
  if (leadError) return { error: leadError };

  revalidateTag(TAGS.posts, "max");
  revalidateTag(TAGS.incidents, "max"); // the lead cascade can move an incident's slot too
  revalidatePath("/", "layout");
  // Articles, opinion and video are three screens over one table: a save can
  // move a piece between them, so refresh all three rather than guess.
  revalidatePath("/admin/articles");
  revalidatePath("/admin/opinion");
  revalidatePath("/admin/videos");
  if (!id) redirect(`/admin/posts/${postId}`);
  return { ok: true };
}

export async function deletePost(form: FormData) {
  await requireEditor();
  const id = String(form.get("id") ?? "");
  if (!id) return;
  const supabase = await createClient();
  // Read the type before the row goes, so we can return to its own section.
  const { data: row } = await supabase.from("posts").select("type").eq("id", id).single();
  // Close the lead rotation up first; the row is about to stop existing.
  await supabase.rpc("demote_from_lead", { p_kind: "post", p_id: id });
  await supabase.from("posts").delete().eq("id", id);
  revalidateTag(TAGS.posts, "max");
  revalidateTag(TAGS.incidents, "max");
  revalidatePath("/", "layout");
  redirect(postSection(row?.type));
}
