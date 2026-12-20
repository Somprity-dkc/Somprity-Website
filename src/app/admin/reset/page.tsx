import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { hasSupabase } from "@/lib/supabase/env";
import { ResetForm } from "./reset-form";

// The admin is per-request and behind a login: it is never prerendered.
export const instant = false;

/**
 * The form an invited member or a returning editor sets their password on.
 *
 * The link itself is not handled here — /admin/reset/confirm does that, because
 * trading the link's credential for a session needs to write cookies and a
 * Server Component cannot. By the time anyone arrives here the session is
 * already whoever the link belonged to, or there is no session at all.
 *
 * Signed in with no link is fine and intended: it is how an editor changes
 * their own password. The form names the account it is about to change, so
 * nobody sets a password on an account they did not mean to.
 *
 * src/proxy.ts lets this page and the confirm route through without a session
 * on purpose: the session is what they are here to create.
 */
export default async function ResetPage({ searchParams }: PageProps<"/admin/reset">) {
  await connection();
  const sp = await searchParams;

  if (!hasSupabase) {
    return (
      <Shell>
        <p className="border-l-2 border-orange bg-sheet p-4 text-[0.95rem] leading-relaxed">
          ডেটাবেজ এখনো যুক্ত হয়নি।
        </p>
      </Shell>
    );
  }

  // Older links, and anything that points straight at this page, still carry
  // their credential in the query. Hand them to the route that can use it
  // rather than ignoring it.
  if (typeof sp.code === "string" || typeof sp.token_hash === "string") {
    const params = new URLSearchParams();
    if (typeof sp.code === "string") params.set("code", sp.code);
    if (typeof sp.token_hash === "string") params.set("token_hash", sp.token_hash);
    if (typeof sp.type === "string") params.set("type", sp.type);
    redirect(`/admin/reset/confirm?${params}`);
  }

  const expired = sp.link === "expired";
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();

  return (
    <Shell>
      {data.user ? (
        <>
          {expired ? (
            <p className="mb-4 border-l-2 border-overprint bg-sheet p-4 text-[0.95rem] leading-relaxed">
              লিংকটি আর কাজ করছে না — একবারই ব্যবহার করা যায়। তবে আপনি এরই মধ্যে লগইন করা আছেন, তাই
              নিচে পাসওয়ার্ড দিতে পারেন।
            </p>
          ) : null}
          <ResetForm email={data.user.email ?? ""} />
        </>
      ) : (
        <>
          <p className="border-l-2 border-overprint bg-sheet p-4 text-[0.95rem] leading-relaxed">
            লিংকটি কাজ করছে না। পাসওয়ার্ড রিসেটের লিংক একবারই ব্যবহার করা যায় এবং অল্প সময় পরে মেয়াদ শেষ
            হয়ে যায়। যিনি আপনাকে যুক্ত করেছেন, তাঁকে নতুন একটি লিংক পাঠাতে বলুন।
          </p>
          <Link href="/admin/login" className="mt-4 inline-block text-[0.92rem] text-teal-deep no-underline">
            লগইন পাতায় যান
          </Link>
        </>
      )}
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-dvh place-items-center px-5 py-12">
      <div className="w-full max-w-[25rem]">
        <div className="mb-6">
          <p className="text-[0.8rem] font-medium tracking-wide text-navy-soft">সম্প্রীতি</p>
          <h1 className="mt-1 text-[1.75rem] leading-tight font-semibold">নতুন পাসওয়ার্ড</h1>
        </div>
        {children}
      </div>
    </main>
  );
}
