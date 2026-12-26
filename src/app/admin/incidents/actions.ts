"use server";

import { redirect } from "next/navigation";
import { revalidatePath, revalidateTag } from "next/cache";
import { requireEditor } from "@/lib/admin/session";
import { TAGS } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
import { applyLead } from "@/lib/admin/lead";
import { incidentSection } from "@/lib/admin/sections";
import { CATEGORIES } from "@/lib/incident-categories";

export type SaveState = { error?: string; ok?: boolean };

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

/** The site a source lives on, shown under its title. */
function publisherOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

/** A count box: blank means not established, which is not the same as zero. */
const count = (f: FormData, k: string) => (/^\d{1,6}$/.test(str(f, k)) ? Number(str(f, k)) : null);

/** Repeater rows arrive as source_kind[], source_title_bn[] … in document order. */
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
      publisher: publisherOf((urls[i] ?? "").trim()),
      sort: i,
    }))
    .filter((s) => s.title_bn || s.title_en);
}

export async function saveIncident(_prev: SaveState, form: FormData): Promise<SaveState> {
  const profile = await requireEditor();
  const supabase = await createClient();

  const id = str(form, "id");
  const slug = str(form, "slug");
  const title_bn = str(form, "title_bn");
  if (!slug) return { error: "স্লাগ দিন।" };
  if (!title_bn) return { error: "বাংলা শিরোনাম দিন।" };

  const status = str(form, "status") === "published" ? "published" : "draft";
  // The map has nowhere to pin a row without one.
  if (status === "published" && !str(form, "district_code")) return { error: "প্রকাশের আগে জেলা বাছুন।" };
  const month = str(form, "occurred_month"); // YYYY-MM — district + month precision only
  if (!/^\d{4}-\d{2}$/.test(month)) return { error: "মাস সঠিক নয় (YYYY-MM)।" };

  const row = {
    slug,
    title_bn,
    title_en: str(form, "title_en"),
    summary_bn: str(form, "summary_bn"),
    summary_en: str(form, "summary_en"),
    district_code: str(form, "district_code") || null,
    occurred_on: `${month}-01`,
    date_precision: "month" as const,
    verification: str(form, "verification") || "awaiting",
    kind: str(form, "kind") === "harmony" ? "harmony" : "incident",
    categories: form.getAll("categories").map(String).filter((c) => c in CATEGORIES),
    fatalities: count(form, "fatalities"),
    injured: count(form, "injured"),
    arrested: count(form, "arrested"),
    cover_image: str(form, "cover_image") || null,
    is_sample: form.get("is_sample") === "on",
    status,
    published_at: status === "published" ? new Date().toISOString() : null,
  };

  let incidentId = id;
  // Read the slot before the update, so the lead call below knows whether this
  // row is already in the rotation.
  const before = id
    ? (await supabase.from("incidents").select("is_lead, lead_order").eq("id", id).single()).data
    : null;

  if (id) {
    const { error } = await supabase.from("incidents").update(row).eq("id", id);
    if (error) return { error: error.message };
  } else {
    const { data, error } = await supabase
      .from("incidents")
      .insert({ ...row, created_by: profile.id })
      .select("id")
      .single();
    if (error) return { error: error.message };
    incidentId = data.id;
  }

  // Sources are small and fully edited in the form, so replace rather than diff.
  const sources = readSources(form);
  await supabase.from("incident_sources").delete().eq("incident_id", incidentId);
  if (sources.length) {
    await supabase
      .from("incident_sources")
      .insert(sources.map((s) => ({ ...s, incident_id: incidentId })));
  }

  const leadError = await applyLead(
    supabase,
    "incident",
    incidentId,
    form.get("is_lead") === "on",
    before,
  );
  if (leadError) return { error: leadError };

  revalidateTag(TAGS.incidents, "max");
  revalidateTag(TAGS.posts, "max"); // the lead cascade can move a post's slot too
  revalidatePath("/", "layout");
  // A save can move a story between the two sections, so refresh both.
  revalidatePath("/admin/incidents");
  revalidatePath("/admin/harmony");
  if (!id) redirect(`/admin/incidents/${incidentId}`);
  return { ok: true };
}

export async function deleteIncident(form: FormData) {
  await requireEditor();
  const id = String(form.get("id") ?? "");
  if (!id) return;
  const supabase = await createClient();
  // Read the kind before the row goes, so we can return to its own section.
  const { data: row } = await supabase.from("incidents").select("kind").eq("id", id).single();
  // Close the lead rotation up first; the row is about to stop existing.
  await supabase.rpc("demote_from_lead", { p_kind: "incident", p_id: id });
  await supabase.from("incidents").delete().eq("id", id);
  revalidateTag(TAGS.incidents, "max");
  revalidateTag(TAGS.posts, "max");
  revalidatePath("/", "layout");
  redirect(incidentSection(row?.kind));
}
