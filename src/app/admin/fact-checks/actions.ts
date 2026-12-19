"use server";

import { redirect } from "next/navigation";
import { revalidatePath, revalidateTag } from "next/cache";
import { requireEditor } from "@/lib/admin/session";
import { TAGS } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
import { applyLead } from "@/lib/admin/lead";
import type { SaveState } from "../incidents/actions";

export type { SaveState };

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

function readSources(f: FormData) {
  const kinds = f.getAll("source_kind").map(String);
  const bn = f.getAll("source_title_bn").map(String);
  const en = f.getAll("source_title_en").map(String);
  const urls = f.getAll("source_url").map(String);
  return kinds
    .map((kind, i) => ({
      kind,
      title_bn: (bn[i] ?? "").trim(),
      title_en: (en[i] ?? "").trim(),
      url: (urls[i] ?? "").trim() || null,
      sort: i,
    }))
    .filter((s) => s.title_bn || s.title_en);
}

function readPerspectives(f: FormData) {
  const faiths = f.getAll("perspective_faith").map(String);
  const bn = f.getAll("perspective_text_bn").map(String);
  const en = f.getAll("perspective_text_en").map(String);
  return faiths
    .map((faith, i) => ({ faith, text_bn: (bn[i] ?? "").trim(), text_en: (en[i] ?? "").trim() }))
    .filter((p) => p.text_bn || p.text_en);
}

export async function saveFactCheck(_prev: SaveState, form: FormData): Promise<SaveState> {
  const profile = await requireEditor();
  const supabase = await createClient();

  const id = str(form, "id");
  const slug = str(form, "slug");
  const claim_bn = str(form, "claim_bn");
  if (!slug) return { error: "স্লাগ দিন।" };
  if (!claim_bn) return { error: "বাংলায় দাবিটি লিখুন।" };

  const status = str(form, "status") === "published" ? "published" : "draft";
  const month = str(form, "occurred_month");

  const row = {
    slug,
    claim_bn,
    claim_en: str(form, "claim_en"),
    verdict: str(form, "verdict") || "unverified",
    finding_bn: str(form, "finding_bn"),
    finding_en: str(form, "finding_en"),
    platform: str(form, "platform") || null,
    occurred_on: /^\d{4}-\d{2}$/.test(month) ? `${month}-01` : null,
    tags: str(form, "tags")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean),
    cover_image: str(form, "cover_image") || null,
    perspectives: readPerspectives(form),
    status,
    published_at: status === "published" ? new Date().toISOString() : null,
  };

  let factCheckId = id;
  // Read the slot before the update, so the lead call below knows whether this
  // row is already on the front page.
  const before = id
    ? (await supabase.from("fact_checks").select("is_lead, lead_order").eq("id", id).single()).data
    : null;

  if (id) {
    const { error } = await supabase.from("fact_checks").update(row).eq("id", id);
    if (error) return { error: error.message };
  } else {
    const { data, error } = await supabase
      .from("fact_checks")
      .insert({ ...row, created_by: profile.id })
      .select("id")
      .single();
    if (error) return { error: error.message };
    factCheckId = data.id;
  }

  const sources = readSources(form);
  await supabase.from("fact_check_sources").delete().eq("fact_check_id", factCheckId);
  if (sources.length) {
    await supabase
      .from("fact_check_sources")
      .insert(sources.map((s) => ({ ...s, fact_check_id: factCheckId })));
  }

  const leadError = await applyLead(supabase, "fact_check", factCheckId, form.get("is_lead") === "on", before);
  if (leadError) return { error: leadError };

  revalidateTag(TAGS.factChecks, "max");
  // The front-page cascade can move an incident's or a post's slot too.
  revalidateTag(TAGS.incidents, "max");
  revalidateTag(TAGS.posts, "max");
  revalidatePath("/", "layout");
  revalidatePath("/admin/fact-checks");
  revalidatePath("/admin/front");
  if (!id) redirect(`/admin/fact-checks/${factCheckId}`);
  return { ok: true };
}

export async function deleteFactCheck(form: FormData) {
  await requireEditor();
  const id = String(form.get("id") ?? "");
  if (!id) return;
  const supabase = await createClient();
  // Close the front-page rotation up first; the row is about to stop existing.
  await supabase.rpc("demote_from_lead", { p_kind: "fact_check", p_id: id });
  await supabase.from("fact_checks").delete().eq("id", id);
  revalidateTag(TAGS.factChecks, "max");
  revalidateTag(TAGS.incidents, "max");
  revalidateTag(TAGS.posts, "max");
  revalidatePath("/", "layout");
  redirect("/admin/fact-checks");
}
