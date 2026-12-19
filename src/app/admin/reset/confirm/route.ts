import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { hasSupabase } from "@/lib/supabase/env";

/**
 * Where an invite or reset link actually lands.
 *
 * This is a route handler and not a page for one reason: trading the link's
 * one-time credential for a session writes cookies, and a Server Component
 * cannot write cookies — Next drops them without complaint. Done on the page,
 * the exchange appeared to succeed, left no session behind, and the form then
 * fell through to whoever was already signed in on that browser. An admin
 * opening a colleague's invite would have been shown a form that set their own
 * password.
 *
 * So: sign out whatever session is already here, then exchange, then send the
 * visitor on to the form. If the exchange fails there is deliberately nobody
 * signed in, and the form has nothing to offer.
 */
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  // An invite and a recovery arrive with different OTP types; the wrong one is
  // rejected outright.
  const type = url.searchParams.get("type") === "invite" ? "invite" : "recovery";

  const done = (ok: boolean) =>
    NextResponse.redirect(new URL(ok ? "/admin/reset" : "/admin/reset?link=expired", url.origin));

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
