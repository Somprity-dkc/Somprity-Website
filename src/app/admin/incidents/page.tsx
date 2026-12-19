import Link from "next/link";
import { requireEditor } from "@/lib/admin/session";
import { createClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/shell";
import { EmptyRow, LeadBadge, StatusPill, Table } from "@/components/admin/ui";
import meta from "@/data/bd-meta.json";
import type { IncidentRow } from "@/lib/supabase/types";

const DISTRICT = new Map(meta.districts.map((d) => [d.id, d.bn]));

const VERIFICATION: Record<string, string> = {
  awaiting: "যাচাই চলছে",
  verified: "যাচাইকৃত",
  false: "ভুয়া",
  misleading: "বিভ্রান্তিকর",
};

// The admin is per-request and behind a login: it is never prerendered.
export const instant = false;

export default async function IncidentsList({ searchParams }: PageProps<"/admin/incidents">) {
  const profile = await requireEditor();
  const sp = await searchParams;
  const status = typeof sp.status === "string" ? sp.status : "";
  const district = typeof sp.district === "string" ? sp.district : "";

  const supabase = await createClient();
  let query = supabase
    .from("incidents")
    .select("id, slug, title_bn, district_code, occurred_on, verification, kind, status, is_sample, is_lead, lead_order")
    .order("occurred_on", { ascending: false })
    .limit(200);
  if (status) query = query.eq("status", status);
  if (district) query = query.eq("district_code", district);

  const { data, error } = await query;
  const rows = (data ?? []) as Pick<
    IncidentRow,
    | "id"
    | "slug"
    | "title_bn"
    | "district_code"
    | "occurred_on"
    | "verification"
    | "kind"
    | "status"
    | "is_sample"
    | "is_lead"
    | "lead_order"
  >[];

  return (
    <AdminShell
      profile={profile}
      current="/admin/incidents"
      title="ঘটনা"
      action={
        <Link
          href="/admin/incidents/new"
          className="bg-navy-deep px-4 py-2 text-[0.9rem] font-medium text-sheet no-underline hover:bg-teal-deep"
        >
          নতুন ঘটনা
        </Link>
      }
    >
      <form className="mb-5 flex flex-wrap gap-3">
        <select
          name="status"
          defaultValue={status}
          className="border border-rule bg-sheet px-3 py-2 text-[0.9rem]"
        >
          <option value="">সব অবস্থা</option>
          <option value="draft">খসড়া</option>
          <option value="published">প্রকাশিত</option>
        </select>
        <select
          name="district"
          defaultValue={district}
          className="border border-rule bg-sheet px-3 py-2 text-[0.9rem]"
        >
          <option value="">সব জেলা</option>
          {meta.districts.map((d) => (
            <option key={d.id} value={d.id}>
              {d.bn}
            </option>
          ))}
        </select>
        <button type="submit" className="border border-navy px-4 py-2 text-[0.9rem] font-medium">
          ফিল্টার
        </button>
      </form>

      {error ? (
        <p className="mb-4 border-l-2 border-overprint pl-3 text-[0.9rem] text-overprint">{error.message}</p>
      ) : null}

      <Table head={["শিরোনাম", "জেলা", "মাস", "যাচাই", "ধরন", "অবস্থা"]}>
        {rows.length === 0 ? (
          <EmptyRow>কোনো ঘটনা নেই।</EmptyRow>
        ) : (
          rows.map((r) => (
            <tr key={r.id} className="border-b border-rule last:border-b-0 hover:bg-paper">
              <td className="px-4 py-3">
                <Link href={`/admin/incidents/${r.id}`} className="font-medium no-underline hover:text-teal-deep">
                  {r.title_bn}
                </Link>
                {r.lead_order ? <LeadBadge order={r.lead_order} /> : null}
                {r.is_sample ? <span className="ml-2 text-[0.78rem] text-navy-soft">নমুনা</span> : null}
              </td>
              <td className="px-4 py-3 text-navy-soft">{DISTRICT.get(r.district_code ?? "") ?? "—"}</td>
              <td className="px-4 py-3 text-navy-soft">{r.occurred_on?.slice(0, 7)}</td>
              <td className="px-4 py-3 text-navy-soft">{VERIFICATION[r.verification]}</td>
              <td className="px-4 py-3 text-navy-soft">{r.kind === "harmony" ? "সম্প্রীতি" : "ঘটনা"}</td>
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
