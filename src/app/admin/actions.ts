"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type AuthState = { error?: string };

export async function signIn(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const next = String(formData.get("next") ?? "/admin");

  if (!email || !password) return { error: "ইমেইল ও পাসওয়ার্ড দুটিই দিন।" };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  // Deliberately vague: a precise message tells an attacker which half was right.
  if (error) return { error: "ইমেইল বা পাসওয়ার্ড মেলেনি।" };

  redirect(next.startsWith("/admin") ? next : "/admin");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

/**
 * Set a new password for whoever the current session belongs to — either the
 * one /admin/reset just created from an email link, or an editor already
 * signed in and changing their own.
 */
export async function updatePassword(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (password.length < 8) return { error: "পাসওয়ার্ড অন্তত ৮ অক্ষরের হতে হবে।" };
  if (password !== confirm) return { error: "দুটি পাসওয়ার্ড মেলেনি।" };

  const supabase = await createClient();
  // Without a session there is nobody to change, which is what an expired or
  // reused link looks like.
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { error: "লিংকটির মেয়াদ শেষ। আবার রিসেট করুন।" };

  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: error.message };

  redirect("/admin");
}

export async function sendReset(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim();
  if (!email) return { error: "ইমেইল দিন।" };

  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${process.env.SITE_URL ?? ""}/admin/reset/confirm`,
  });
  // Always the same answer, so the form cannot be used to discover who has an account.
  return { error: undefined };
}
