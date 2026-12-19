"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin/session";
import { createAdminClient } from "@/lib/supabase/server";
import type { Role } from "@/lib/supabase/types";

export type TeamState = { error?: string; notice?: string };

const ROLES: Role[] = ["admin", "editor"];

function readRole(form: FormData): Role | null {
  const value = String(form.get("role") ?? "");
  return (ROLES as string[]).includes(value) ? (value as Role) : null;
}

function resetUrl() {
  const base = process.env.SITE_URL ?? "";
  if (!base) throw new Error("SITE_URL is not set, so an invite link would point nowhere.");
  return `${base.replace(/\/$/, "")}/admin/reset/confirm`;
}

/**
 * Invite someone. Supabase emails them a one-time link; they set their own
 * password at /admin/reset and nobody else ever sees it — not even the admin
 * who invited them.
 *
 * The profile row is not inserted here: the on_auth_user_created trigger in
 * supabase/migrations/20261219090000_schema.sql already writes one, taking the
 * name from user metadata and defaulting the role to editor. So the name is
 * passed into the invite and only the role is set afterwards — an insert would
 * collide with the trigger's row on the primary key.
 */
export async function inviteMember(_prev: TeamState, form: FormData): Promise<TeamState> {
  await requireAdmin();

  const email = String(form.get("email") ?? "")
    .trim()
    .toLowerCase();
  const fullName = String(form.get("full_name") ?? "").trim();
  const role = readRole(form);

  if (!email || !email.includes("@")) return { error: "ঠিক ইমেইল দিন।" };
  if (!fullName) return { error: "নাম দিন।" };
  if (!role) return { error: "ভূমিকা বাছুন।" };

  const admin = createAdminClient();

  const { data: invited, error: authError } = await admin.auth.admin.inviteUserByEmail(email, {
    redirectTo: resetUrl(),
    data: { full_name: fullName },
  });

  if (authError || !invited.user) {
    const message = authError?.message ?? "";
    if (/already|registered|exists/i.test(message)) return { error: "এই ইমেইলে অ্যাকাউন্ট আছে।" };
    // The commonest cause by far: the project is still on Supabase's shared
    // mail service, which refuses outside addresses and throttles hard.
    return {
      error: `আমন্ত্রণ পাঠানো যায়নি — ${message || "ইমেইল সার্ভিস উত্তর দেয়নি"}। Supabase-এ SMTP সেট করা আছে কি না দেখুন।`,
    };
  }

  // Role and name are corrected rather than created. If this fails the account
  // would exist as a plain editor with a guessed name, which is misleading
  // enough to be worth undoing.
  const { error: profileError } = await admin
    .from("profiles")
    .update({ full_name: fullName, role })
    .eq("id", invited.user.id);

  if (profileError) {
    await admin.auth.admin.deleteUser(invited.user.id);
    return { error: `প্রোফাইল তৈরি হয়নি: ${profileError.message}` };
  }

  revalidatePath("/admin/team");
  return { notice: `${fullName}-কে আমন্ত্রণ পাঠানো হয়েছে। লিংক থেকে তিনি নিজের পাসওয়ার্ড দেবেন।` };
}

/** Send the invite again — links expire, and mail goes astray. */
export async function resendInvite(_prev: TeamState, form: FormData): Promise<TeamState> {
  await requireAdmin();

  const email = String(form.get("email") ?? "").trim();
  if (!email) return { error: "ইমেইল পাওয়া যায়নি।" };

  const admin = createAdminClient();
  // A recovery link, not another invite: the account already exists, and an
  // invite would be refused for an address that is taken.
  const { error } = await admin.auth.resetPasswordForEmail(email, { redirectTo: resetUrl() });
  if (error) return { error: error.message };

  return { notice: "লিংক পাঠানো হয়েছে।" };
}

/**
 * Change what someone may do. An admin cannot demote themselves — that could
 * leave the site with no admin at all — and the owner's role is frozen in the
 * database besides.
 */
export async function setRole(form: FormData) {
  const me = await requireAdmin();

  const id = String(form.get("id") ?? "");
  const role = readRole(form);
  if (!id || !role || id === me.id) return;

  const admin = createAdminClient();
  await admin.from("profiles").update({ role }).eq("id", id);
  revalidatePath("/admin/team");
}

/** Remove the account entirely. Their stories stay; only the login goes. */
export async function removeMember(form: FormData) {
  const me = await requireAdmin();

  const id = String(form.get("id") ?? "");
  if (!id || id === me.id) return;

  const admin = createAdminClient();

  // Profile first. A trigger refuses it for the owner account, and the auth
  // user must survive that refusal — otherwise the owner keeps a profile with
  // no way to sign in.
  const { error } = await admin.from("profiles").delete().eq("id", id);
  if (error) return;

  await admin.auth.admin.deleteUser(id);
  revalidatePath("/admin/team");
}
