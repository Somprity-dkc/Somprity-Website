import Link from "next/link";
import { requireEditor } from "@/lib/admin/session";
import { createClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/shell";
import { EmptyRow, LeadBadge, StatusPill, Table } from "@/components/admin/ui";
import type { PostRow } from "@/lib/supabase/types";

export const POST_TYPE: Record<string, string> = {
  article: "প্রবন্ধ",
  guide: "নির্দেশিকা",
  blog: "ব্লগ",
  opinion: "মতামত",
  video: "ভিডিও",
};

// The admin is per-request and behind a login: it is never prerendered.
export const instant = false;

export default async function PostsList({ searchParams }: PageProps<"/admin/posts">) {
  const profile = await requireEditor();
  const sp = await searchParams;
  const type = typeof sp.type === "string" ? sp.type : "";
  const status = typeof sp.status === "string" ? sp.status : "";

  const supabase = await createClient();
  let query = supabase
    .from("posts")
    .select("id, slug, type, title_bn, author_name, status, published_at, is_lead, lead_order")
    .order("published_at", { ascending: false, nullsFirst: false })
    .limit(200);
  if (type) query = query.eq("type", type);
  if (status) query = query.eq("status", status);

  const { data, error } = await query;
  const rows = (data ?? []) as Pick<
    PostRow,
    "id" | "slug" | "type" | "title_bn" | "author_name" | "status" | "published_at" | "is_lead" | "lead_order"
  >[];

  return (
    <AdminShell
      profile={profile}
      current="/admin/posts"
      title="লেখা ও ভিডিও"
      action={
        <Link
          href="/admin/posts/new"
          className="bg-navy-deep px-4 py-2 text-[0.9rem] font-medium text-sheet no-underline hover:bg-teal-deep"
        >
          নতুন লেখা
        </Link>
      }
    >
      <form className="mb-5 flex flex-wrap gap-3">
        <select name="type" defaultValue={type} className="border border-rule bg-sheet px-3 py-2 text-[0.9rem]">
          <option value="">সব ধরন</option>
          {Object.entries(POST_TYPE).map(([v, label]) => (
            <option key={v} value={v}>
              {label}
            </option>
          ))}
        </select>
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

      <Table head={["শিরোনাম", "ধরন", "লেখক", "প্রকাশ", "অবস্থা"]}>
        {rows.length === 0 ? (
          <EmptyRow>কোনো লেখা নেই।</EmptyRow>
        ) : (
          rows.map((r) => (
            <tr key={r.id} className="border-b border-rule last:border-b-0 hover:bg-paper">
              <td className="px-4 py-3">
                <Link href={`/admin/posts/${r.id}`} className="font-medium no-underline hover:text-teal-deep">
                  {r.title_bn}
                </Link>
                {r.lead_order ? <LeadBadge order={r.lead_order} /> : null}
              </td>
              <td className="px-4 py-3 text-navy-soft">{POST_TYPE[r.type] ?? r.type}</td>
              <td className="px-4 py-3 text-navy-soft">{r.author_name ?? "—"}</td>
              <td className="px-4 py-3 text-navy-soft">{r.published_at?.slice(0, 10) ?? "—"}</td>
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
