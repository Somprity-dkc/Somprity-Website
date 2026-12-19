import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/supabase/types";

/**
 * The signed-in editor, or a redirect to the login page. Every admin page and
 * server action calls this first — the proxy guard is a convenience, not the
 * security boundary. RLS is.
 */
export async function requireEditor(): Promise<Profile> {
  // Admin pages are per-request by definition: never prerendered, never cached.
  await connection();
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/admin/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, full_name, role, created_at")
    .eq("id", auth.user.id)
    .single();

  if (!profile) redirect("/admin/no-access");
  return profile as Profile;
}

export async function requireAdmin(): Promise<Profile> {
  const profile = await requireEditor();
  if (profile.role !== "admin") redirect("/admin");
  return profile;
}
