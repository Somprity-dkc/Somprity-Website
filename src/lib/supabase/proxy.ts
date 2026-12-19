import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { hasSupabase, SUPABASE_ANON_KEY, SUPABASE_URL } from "./env";

/**
 * Refreshes the auth cookie on every /admin request and returns the user.
 * Must run before the admin pages read the session, or a stale token logs
 * the editor out mid-edit.
 */
export async function refreshSession(request: NextRequest) {
  const response = NextResponse.next({ request });
  if (!hasSupabase) return { response, user: null };

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(list) {
        for (const { name, value, options } of list) response.cookies.set(name, value, options);
      },
    },
  });

  const { data } = await supabase.auth.getUser();
  return { response, user: data.user };
}
