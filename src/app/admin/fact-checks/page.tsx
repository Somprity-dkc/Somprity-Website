import Link from "next/link";
import { requireEditor } from "@/lib/admin/session";
import { createClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/shell";
import { EmptyRow, LeadBadge, StatusPill, Table } from "@/components/admin/ui";
import type { FactCheckRow } from "@/lib/supabase/types";

export const VERDICT: Record<string, string> = {
  true: "সত্য",
  false: "ভুয়া",
  misleading: "বিভ্রান্তিকর",
  unverified: "অযাচাইকৃত",
  context: "প্রেক্ষাপট দরকার",
};

// The admin is per-request and behind a login: it is never prerendered.
export const instant = false;

export default async function FactChecksList({ searchParams }: PageProps<"/admin/fact-checks">) {
  const profile = await requireEditor();
  const sp = await searchParams;
  const status = typeof sp.status === "string" ? sp.status : "";

  const supabase = await createClient();
  let query = supabase
    .from("fact_checks")
    .select("id, slug, claim_bn, verdict, platform, occurred_on, status, is_lead, lead_order")
    .order("occurred_on", { ascending: false, nullsFirst: false })
    .limit(200);
  if (status) query = query.eq("status", status);

  const { data, error } = await query;
  const rows = (data ?? []) as Pick<
    FactCheckRow,
    "id" | "slug" | "claim_bn" | "verdict" | "platform" | "occurred_on" | "status" | "is_lead" | "lead_order"
  >[];

  return (
    <AdminShell
      profile={profile}
      current="/admin/fact-checks"
      title="ফ্যাক্ট-চেক"
      action={
        <Link
          href="/admin/fact-checks/new"
          className="bg-navy-deep px-4 py-2 text-[0.9rem] font-medium text-sheet no-underline hover:bg-teal-deep"
        >
          নতুন ফ্যাক্ট-চেক
        </Link>
      }
    >
      <form className="mb-5 flex flex-wrap gap-3">
        <select name="status" defaultValue={status} className="border border-rule bg-sheet px-3 py-2 text-[0.9rem]">
          <option value="">সব অবস্থা</option>
          <option value="draft">খসড়া</option>
          <option value="published">প্রকাশিত</option>
        </select>
        <button type="submit" className="border border-navy px-4 py-2 text-[0.9rem] font-medium">
          ফিল্টার
        </button>
      </form>

      {error ? (
        <p className="mb-4 border-l-2 border-overprint pl-3 text-[0.9rem] text-overprint">{error.message}</p>
      ) : null}

      <Table head={["দাবি", "রায়", "প্ল্যাটফর্ম", "মাস", "অবস্থা"]}>
        {rows.length === 0 ? (
          <EmptyRow>কোনো ফ্যাক্ট-চেক নেই।</EmptyRow>
        ) : (
          rows.map((r) => (
            <tr key={r.id} className="border-b border-rule last:border-b-0 hover:bg-paper">
              <td className="px-4 py-3">
                <Link href={`/admin/fact-checks/${r.id}`} className="font-medium no-underline hover:text-teal-deep">
                  {r.claim_bn}
                </Link>
                {r.lead_order ? <LeadBadge order={r.lead_order} /> : null}
              </td>
              <td className="px-4 py-3 text-navy-soft">{VERDICT[r.verdict]}</td>
              <td className="px-4 py-3 text-navy-soft">{r.platform ?? "—"}</td>
              <td className="px-4 py-3 text-navy-soft">{r.occurred_on?.slice(0, 7) ?? "—"}</td>
              <td className="px-4 py-3">
                <StatusPill status={r.status} />
              </td>
            </tr>
          ))
        )}
      </Table>
    </AdminShell>
  );
}
