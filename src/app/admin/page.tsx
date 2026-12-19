import Link from "next/link";
import { requireEditor } from "@/lib/admin/session";
import { createClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/shell";
import { StatusPill } from "@/components/admin/ui";

type Recent = { id: string; title: string; href: string; status: string; updated_at: string };

// The admin is per-request and behind a login: it is never prerendered.
export const instant = false;

export default async function Dashboard() {
  const profile = await requireEditor();
  const supabase = await createClient();

  const count = (table: string, filter?: [string, string]) => {
    let q = supabase.from(table).select("id", { count: "exact", head: true });
    if (filter) q = q.eq(filter[0], filter[1]);
    return q;
  };

  const typeCount = (type: string) =>
    supabase.from("posts").select("id", { count: "exact", head: true }).eq("type", type);

  const [incidents, drafts, factChecks, harmony, opinion, articles, videos, inbox, recentIncidents, recentPosts] =
    await Promise.all([
    count("incidents", ["status", "published"]),
    count("incidents", ["status", "draft"]),
    count("fact_checks", ["status", "published"]),
    count("incidents", ["kind", "harmony"]),
    typeCount("opinion"),
    supabase.from("posts").select("id", { count: "exact", head: true }).in("type", ["article", "guide", "blog"]),
    typeCount("video"),
    count("submissions", ["handled", "false"]),
    supabase.from("incidents").select("id, title_bn, status, updated_at").order("updated_at", { ascending: false }).limit(5),
    supabase.from("posts").select("id, title_bn, status, updated_at").order("updated_at", { ascending: false }).limit(5),
  ]);

  // One tile per sidebar section, in the sidebar's order. The labels count
  // items (ঘটনা), while the nav names sections (ইনসিডেন্ট ওয়াচ) — a tile reads
  // "কতগুলো", a nav entry reads "কোথায়".
  const tiles = [
    { label: "প্রকাশিত ঘটনা", value: incidents.count ?? 0, href: "/admin/incidents?status=published" },
    { label: "খসড়া ঘটনা", value: drafts.count ?? 0, href: "/admin/incidents?status=draft" },
    { label: "সম্প্রীতির গল্প", value: harmony.count ?? 0, href: "/admin/harmony" },
    { label: "ফ্যাক্ট-চেক", value: factChecks.count ?? 0, href: "/admin/fact-checks" },
    { label: "মতামত", value: opinion.count ?? 0, href: "/admin/opinion" },
    { label: "আর্টিকেল", value: articles.count ?? 0, href: "/admin/articles" },
    { label: "ভিডিও", value: videos.count ?? 0, href: "/admin/videos" },
    { label: "নতুন বার্তা", value: inbox.count ?? 0, href: "/admin/submissions" },
  ];

  const recent: Recent[] = [
    ...(recentIncidents.data ?? []).map((r) => ({
      id: r.id, title: r.title_bn, href: `/admin/incidents/${r.id}`, status: r.status, updated_at: r.updated_at,
    })),
    ...(recentPosts.data ?? []).map((r) => ({
      id: r.id, title: r.title_bn, href: `/admin/posts/${r.id}`, status: r.status, updated_at: r.updated_at,
    })),
  ]
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
    .slice(0, 8);

  return (
    <AdminShell profile={profile} current="/admin" title="ড্যাশবোর্ড">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map((t) => (
          <Link
            key={t.label}
            href={t.href}
            className="bg-sheet p-4 no-underline shadow-[0_0_0_1px_var(--color-rule)] transition-colors hover:bg-paper"
          >
            <span className="block text-[2rem] leading-none font-semibold">
              {new Intl.NumberFormat("bn-BD").format(t.value)}
            </span>
            <span className="mt-1.5 block text-[0.85rem] text-navy-soft">{t.label}</span>
          </Link>
        ))}
      </div>

      <h2 className="mt-9 mb-3 text-[1.05rem] font-semibold">সর্বশেষ পরিবর্তন</h2>
      <ul className="divide-y divide-rule bg-sheet shadow-[0_0_0_1px_var(--color-rule)]">
        {recent.length === 0 ? (
          <li className="px-4 py-8 text-center text-[0.95rem] text-navy-soft">এখনো কিছু নেই।</li>
        ) : (
          recent.map((r) => (
            <li key={r.id} className="flex items-center justify-between gap-4 px-4 py-3">
              <Link href={r.href} className="min-w-0 flex-1 truncate font-medium no-underline hover:text-teal-deep">
                {r.title}
              </Link>
              <StatusPill status={r.status} />
            </li>
          ))
        )}
      </ul>
    </AdminShell>
  );
}
