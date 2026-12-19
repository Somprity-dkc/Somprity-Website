import Link from "next/link";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { hasSupabase } from "@/lib/supabase/env";
import { ResetForm } from "./reset-form";

// The admin is per-request and behind a login: it is never prerendered.
export const instant = false;

/**
 * Where a password-reset email lands.
 *
 * The link carries a one-time credential that has to be traded for a session
 * before a new password can be set. Supabase sends it as `code` under PKCE and
 * as `token_hash` + `type` under the older flow, so both are accepted — which
 * one arrives depends on the project's email template, and a reset that only
 * works on one of them is a reset that silently fails for everybody else.
 *
 * Invitations from /admin/team land here too: a new member setting their first
 * password is the same page, so no password is ever typed by anyone else.
 *
 * src/proxy.ts lets this page through without a session on purpose: the
 * session is what the page is here to create.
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

  const code = typeof sp.code === "string" ? sp.code : null;
  const tokenHash = typeof sp.token_hash === "string" ? sp.token_hash : null;
  // An invite link and a reset link land here alike — the first password and a
  // replacement are the same act — but they carry different OTP types, and the
  // wrong one is rejected.
  const otpType = sp.type === "invite" ? "invite" : "recovery";

  const supabase = await createClient();
  if (code) {
    await supabase.auth.exchangeCodeForSession(code);
  } else if (tokenHash) {
    await supabase.auth.verifyOtp({ type: otpType, token_hash: tokenHash });
  }

  // Already signed in is fine — this is also how an editor changes their own
  // password without waiting for an email.
  const { data } = await supabase.auth.getUser();

  return (
    <Shell>
      {data.user ? (
        <ResetForm email={data.user.email ?? ""} />
      ) : (
        <>
          <p className="border-l-2 border-overprint bg-sheet p-4 text-[0.95rem] leading-relaxed">
            লিংকটি কাজ করছে না। পাসওয়ার্ড রিসেটের লিংক একবারই ব্যবহার করা যায় এবং অল্প সময় পরে মেয়াদ শেষ হয়ে যায়।
          </p>
          <Link href="/admin/login" className="mt-4 inline-block text-[0.92rem] text-teal-deep no-underline">
            আবার চেষ্টা করুন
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
