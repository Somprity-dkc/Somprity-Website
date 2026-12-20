import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { hasSupabase } from "@/lib/supabase/env";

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

  const supabase = await createClient();

  // Before anything else. The link must not be able to ride on a session that
  // belongs to somebody else — that is the whole point of this file.
  await supabase.auth.signOut({ scope: "local" });

  const { error } = code
    ? await supabase.auth.exchangeCodeForSession(code)
    : await supabase.auth.verifyOtp({ type, token_hash: tokenHash! });

  return done(!error);
}

function str(value: FormDataEntryValue | null) {
  return typeof value === "string" && value.length > 0 ? value : "";
}
