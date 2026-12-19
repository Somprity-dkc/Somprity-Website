import Link from "next/link";
import { signOut } from "@/app/admin/actions";
import type { Profile } from "@/lib/supabase/types";

// The sidebar mirrors the public site's sections — same words, same order as
// the header nav in src/components/site-header.tsx, so an editor is never
// translating between what they manage and what a reader sees. Keep the two in
// step when either changes.
//
// সম্প্রীতির গল্প has no public page of its own yet: harmony stories surface
// inside Incident Watch. It sits directly under it for that reason.
//
// Media is not a section — it is the shared image store, reached from inside
// every editor — so it sits below the rule with the inbox.
const NAV = [
  { href: "/admin", label: "ড্যাশবোর্ড", exact: true },
  { href: "/admin/front", label: "প্রথম পাতা" },
  { href: "/admin/incidents", label: "ইনসিডেন্ট ওয়াচ" },
  { href: "/admin/harmony", label: "সম্প্রীতির গল্প" },
  { href: "/admin/fact-checks", label: "ফ্যাক্ট-চেক" },
  { href: "/admin/opinion", label: "মতামত" },
  { href: "/admin/articles", label: "আর্টিকেল" },
  { href: "/admin/videos", label: "ভিডিও" },
];

const TOOLS = [
  { href: "/admin/submissions", label: "ইনবক্স" },
  { href: "/admin/media", label: "মিডিয়া" },
];

// Only an admin may add or remove people, so only an admin is shown the door.
const ADMIN_TOOLS = [{ href: "/admin/team", label: "টিম" }];

function NavLink({
  item,
  current,
}: {
  item: { href: string; label: string; exact?: boolean };
  current: string;
}) {
  const active = item.exact ? current === item.href : current.startsWith(item.href);
  return (
    <Link
      href={item.href}
      className={`shrink-0 px-3 py-2 text-[0.92rem] no-underline transition-colors ${
        active ? "bg-sheet/15 text-sheet" : "hover:bg-sheet/10 hover:text-sheet"
      }`}
    >
      {item.label}
    </Link>
  );
}

export function AdminShell({
  profile,
  current,
  title,
  action,
  children,
}: {
  profile: Profile;
  current: string;
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[14rem_minmax(0,1fr)]">
      <aside className="bg-navy-deep text-sheet/80 lg:min-h-dvh">
        <div className="flex items-center justify-between px-5 py-4 lg:block">
          <Link href="/admin" className="text-[1.05rem] font-semibold text-sheet no-underline">
            সম্প্রীতি
          </Link>
          <p className="hidden text-[0.78rem] lg:mt-0.5 lg:block">অ্যাডমিন</p>
        </div>

        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:mt-3 lg:flex-col lg:overflow-visible">
          {NAV.map((item) => (
            <NavLink key={item.href} item={item} current={current} />
          ))}

          <span className="hidden lg:my-2 lg:block lg:border-t lg:border-sheet/15" aria-hidden />

          {TOOLS.map((item) => (
            <NavLink key={item.href} item={item} current={current} />
          ))}

          {profile.role === "admin"
            ? ADMIN_TOOLS.map((item) => <NavLink key={item.href} item={item} current={current} />)
            : null}
        </nav>

        <form action={signOut} className="hidden border-t border-sheet/15 px-3 py-4 lg:block">
          <p className="px-3 pb-2 text-[0.82rem]">{profile.full_name}</p>
          <button type="submit" className="px-3 py-1.5 text-[0.88rem] text-sheet/70 hover:text-orange">
            সাইন আউট
          </button>
        </form>
      </aside>

      <div className="min-w-0">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-rule bg-sheet px-5 py-4 lg:px-8">
          <h1 className="text-[1.35rem] font-semibold">{title}</h1>
          {action}
        </header>
        <main className="px-5 py-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
