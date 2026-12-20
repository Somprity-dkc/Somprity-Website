import { NextResponse, type NextRequest } from "next/server";
import { createClient as createPlainClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { hasSupabase, SUPABASE_ANON_KEY, SUPABASE_URL } from "@/lib/supabase/env";

/**
 * Where an invite or reset link's credential is actually spent.
 *
 * Two things force this to be a POST route handler rather than a page.
 *
 * First, cookies: trading the link's one-time credential for a session writes
 * them, and a Server Component cannot write cookies — Next drops them without
 * complaint. Done on a page, the exchange appeared to succeed, left no session
 * behind, and the form then fell through to whoever was already signed in on
 * that browser.
 *
 * Second, prefetching: the credential is single-use, so anything that fetches
 * the link before its owner does destroys it. WhatsApp fetches a URL to build
 * its preview card; mail scanners do the same. While the exchange happened on
 * GET, the preview bot spent the token and the person tapping the link was
 * told it had expired. Nothing presses a button, so the exchange lives behind
 * one: /admin/reset/confirm renders it, this route answers it.
 *
 * The exchange runs on a throwaway client that holds no cookies, and the
 * browser's own session is only touched once the credential has proved good.
 * An earlier version signed out first and verified afterwards, which meant a
 * second press of a spent link — tapping it again in WhatsApp, say — threw
 * away the perfectly good session the first press had just created. Two people
 * were logged straight back out that way. A failed credential must change
 * nothing; a good one must replace whoever is here.
 */
export async function POST(request: NextRequest) {
  const form = await request.formData();
  const code = str(form.get("code"));
  const tokenHash = str(form.get("token_hash"));
  // An invite and a recovery arrive with different OTP types; the wrong one is
  // rejected outright.
  const type = str(form.get("type")) === "invite" ? "invite" : "recovery";

  // 303, so the browser follows with a GET and a refresh does not re-post a
  // credential that has already been spent.
  const done = (ok: boolean) =>
    NextResponse.redirect(
      new URL(ok ? "/admin/reset" : "/admin/reset?link=expired", request.nextUrl.origin),
      303,
    );

  if (!hasSupabase || (!code && !tokenHash)) return done(false);

  // No cookies, no stored session: this client exists only to find out whether
  // the credential is good, and it must not be able to answer with the session
  // already in the browser.
  const probe = createPlainClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });

  const { data, error } = code
    ? await probe.auth.exchangeCodeForSession(code)
    : await probe.auth.verifyOtp({ type, token_hash: tokenHash! });

  const session = data?.session;
  if (error || !session) return done(false);

  // The credential is good, so it wins: whoever was signed in on this browser
  // is replaced by the account the link belongs to.
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  const { error: setError } = await supabase.auth.setSession({
    access_token: session.access_token,
    refresh_token: session.refresh_token,
  });

  return done(!setError);
}

function str(value: FormDataEntryValue | null) {
  return typeof value === "string" && value.length > 0 ? value : "";
}
