import { revalidatePath } from "next/cache";
import { requireEditor } from "@/lib/admin/session";
import { createClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/shell";
import { EmptyRow, Table } from "@/components/admin/ui";
import type { Submission } from "@/lib/supabase/types";

const KIND: Record<string, string> = {
  tip: "তথ্য",
  volunteer: "স্বেচ্ছাসেবা",
  reel: "রিল",
  contact: "যোগাযোগ",
};

async function toggleHandled(form: FormData) {
  "use server";
  await requireEditor();
  const id = String(form.get("id") ?? "");
  const handled = form.get("handled") === "true";
  if (!id) return;
  const supabase = await createClient();
  await supabase.from("submissions").update({ handled: !handled }).eq("id", id);
  revalidatePath("/admin/submissions");
}

// The admin is per-request and behind a login: it is never prerendered.
export const instant = false;

export default async function SubmissionsInbox({ searchParams }: PageProps<"/admin/submissions">) {
  const profile = await requireEditor();
  const sp = await searchParams;
  const kind = typeof sp.kind === "string" ? sp.kind : "";

  const supabase = await createClient();
  let query = supabase.from("submissions").select("*").order("created_at", { ascending: false }).limit(200);
  if (kind) query = query.eq("kind", kind);
  const { data, error } = await query;
  const rows = (data ?? []) as Submission[];

  return (
    <AdminShell profile={profile} current="/admin/submissions" title="ইনবক্স">
      <form className="mb-5 flex flex-wrap gap-3">
        <select name="kind" defaultValue={kind} className="border border-rule bg-sheet px-3 py-2 text-[0.9rem]">
          <option value="">সব ধরন</option>
          {Object.entries(KIND).map(([v, label]) => (
            <option key={v} value={v}>
              {label}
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

      <Table head={["ধরন", "নাম", "বার্তা", "যোগাযোগ", "তারিখ", ""]}>
        {rows.length === 0 ? (
          <EmptyRow>কোনো বার্তা নেই।</EmptyRow>
        ) : (
          rows.map((r) => (
            <tr key={r.id} className={`border-b border-rule last:border-b-0 ${r.handled ? "text-navy-soft" : ""}`}>
              <td className="px-4 py-3">{KIND[r.kind] ?? r.kind}</td>
              <td className="px-4 py-3">{r.name}</td>
              <td className="max-w-[28rem] px-4 py-3">{r.message}</td>
              <td className="px-4 py-3 text-[0.85rem]">
                {r.email ?? ""} {r.phone ?? ""}
              </td>
              <td className="px-4 py-3 text-[0.85rem]">{r.created_at.slice(0, 10)}</td>
              <td className="px-4 py-3 text-right">
                <form action={toggleHandled}>
                  <input type="hidden" name="id" value={r.id} />
                  <input type="hidden" name="handled" value={String(r.handled)} />
                  <button type="submit" className="text-[0.85rem] text-teal-deep hover:underline">
                    {r.handled ? "ফিরিয়ে আনুন" : "সম্পন্ন"}
                  </button>
                </form>
              </td>
            </tr>
          ))
        )}
      </Table>
    </AdminShell>
  );
}
