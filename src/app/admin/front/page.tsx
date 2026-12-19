import { requireEditor } from "@/lib/admin/session";
import { createClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/shell";
import { FrontArranger, type Candidate } from "./front-arranger";

// The admin is per-request and behind a login: it is never prerendered.
export const instant = false;

/** Everything published that could hold a slot, newest first per kind. */
async function candidates(): Promise<Candidate[]> {
  const supabase = await createClient();
  const [incidents, posts, factChecks] = await Promise.all([
    supabase
      .from("incidents")
      .select("id, slug, title_bn, kind, cover_image, occurred_on, lead_order")
      .eq("status", "published")
      .order("occurred_on", { ascending: false })
      .limit(60),
    supabase
      .from("posts")
      .select("id, slug, title_bn, type, cover_image, published_at, lead_order")
      .eq("status", "published")
      .order("published_at", { ascending: false, nullsFirst: false })
      .limit(60),
    supabase
      .from("fact_checks")
      .select("id, slug, claim_bn, verdict, cover_image, occurred_on, lead_order")
      .eq("status", "published")
      .order("occurred_on", { ascending: false, nullsFirst: false })
      .limit(60),
  ]);

  const out: Candidate[] = [];
  for (const r of incidents.data ?? []) {
    out.push({
      key: `incident:${r.id}`,
      kind: "incident",
      id: r.id,
      title: r.title_bn,
      label: r.kind === "harmony" ? "সম্প্রীতির গল্প" : "ঘটনা",
      cover: r.cover_image,
      slot: r.lead_order,
    });
  }
  for (const r of posts.data ?? []) {
    out.push({
      key: `post:${r.id}`,
      kind: "post",
      id: r.id,
      title: r.title_bn,
      label: POST_LABEL[r.type] ?? "লেখা",
      cover: r.cover_image,
      slot: r.lead_order,
    });
  }
  for (const r of factChecks.data ?? []) {
    out.push({
      key: `fact_check:${r.id}`,
      kind: "fact_check",
      id: r.id,
      title: r.claim_bn,
      label: "ফ্যাক্ট-চেক",
      cover: r.cover_image,
      slot: r.lead_order,
    });
  }
  return out;
}

const POST_LABEL: Record<string, string> = {
  article: "প্রবন্ধ",
  guide: "নির্দেশিকা",
  blog: "ব্লগ",
  opinion: "মতামত",
  video: "ভিডিও",
};

export default async function FrontPageAdmin() {
  const profile = await requireEditor();
  const all = await candidates();

  return (
    <AdminShell profile={profile} current="/admin/front" title="প্রথম পাতা">
      <FrontArranger all={all} />
    </AdminShell>
  );
}
