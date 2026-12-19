// One list body behind আর্টিকেল, মতামত and ভিডিও.
//
// All three are rows of `posts`, separated by `type`. The nav mirrors the
// public site rather than the table, because nobody thinks "a post of type
// video" — they think "a video". The shared screen keeps that from costing
// three copies of the same list.

import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/shell";
import { EmptyRow, LeadBadge, StatusPill, Table } from "@/components/admin/ui";
import type { PostRow, Profile } from "@/lib/supabase/types";

export const POST_TYPE: Record<string, string> = {
  article: "প্রবন্ধ",
  guide: "নির্দেশিকা",
  blog: "ব্লগ",
  opinion: "মতামত",
  video: "ভিডিও",
};

type Row = Pick<
  PostRow,
  "id" | "slug" | "type" | "title_bn" | "author_name" | "status" | "published_at" | "is_lead" | "lead_order"
>;

export async function PostsScreen({
  profile,
  current,
  title,
  types,
  newType,
  newLabel,
  emptyLabel,
  status,
  /** Shown only where one list holds more than one type. */
  showType = false,
}: {
  profile: Profile;
  current: string;
  title: string;
  types: string[];
  newType: string;
  newLabel: string;
  emptyLabel: string;
  status: string;
  showType?: boolean;
}) {
  const supabase = await createClient();
  let query = supabase
    .from("posts")
    .select("id, slug, type, title_bn, author_name, status, published_at, is_lead, lead_order")
    .in("type", types)
    .order("published_at", { ascending: false, nullsFirst: false })
    .limit(200);
  if (status) query = query.eq("status", status);

  const { data, error } = await query;
  const rows = (data ?? []) as Row[];

  const head = showType
    ? ["শিরোনাম", "ধরন", "লেখক", "প্রকাশ", "অবস্থা"]
    : ["শিরোনাম", "লেখক", "প্রকাশ", "অবস্থা"];

  return (
    <AdminShell
      profile={profile}
      current={current}
      title={title}
      action={
        <Link
          href={`/admin/posts/new?type=${newType}`}
          className="rounded-[3px] bg-navy-deep px-4 py-2 text-[0.9rem] font-medium text-sheet no-underline hover:bg-teal-deep"
        >
          {newLabel}
        </Link>
      }
    >
      <form className="mb-5 flex flex-wrap gap-3">
        <select
          name="status"
          defaultValue={status}
          className="rounded-[3px] border border-rule bg-sheet px-3 py-2 text-[0.9rem]"
        >
          <option value="">সব অবস্থা</option>
          <option value="draft">খসড়া</option>
          <option value="published">প্রকাশিত</option>
        </select>
        <button type="submit" className="rounded-[3px] border border-navy px-4 py-2 text-[0.9rem] font-medium">
          ফিল্টার
        </button>
      </form>

      {error ? (
        <p className="mb-4 border-l-2 border-overprint pl-3 text-[0.9rem] text-overprint">{error.message}</p>
      ) : null}

      <Table head={head}>
        {rows.length === 0 ? (
          <EmptyRow>{emptyLabel}</EmptyRow>
        ) : (
          rows.map((r) => (
            <tr key={r.id} className="border-b border-rule last:border-b-0 hover:bg-paper">
              <td className="px-4 py-3">
                <Link href={`/admin/posts/${r.id}`} className="font-medium no-underline hover:text-teal-deep">
                  {r.title_bn}
                </Link>
                {r.lead_order ? <LeadBadge order={r.lead_order} /> : null}
              </td>
              {showType ? <td className="px-4 py-3 text-navy-soft">{POST_TYPE[r.type] ?? r.type}</td> : null}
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
