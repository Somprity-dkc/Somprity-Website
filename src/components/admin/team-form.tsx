"use client";

import { useActionState } from "react";
import { inviteMember, resendInvite, type TeamState } from "@/app/admin/team/actions";
import { input } from "./ui";

function Notice({ state }: { state: TeamState }) {
  if (state.error) {
    return (
      <p role="alert" className="border-l-2 border-overprint pl-3 text-[0.9rem] text-overprint">
        {state.error}
      </p>
    );
  }
  if (state.notice) {
    return (
      <p role="status" className="border-l-2 border-teal pl-3 text-[0.9rem] text-teal-deep">
        {state.notice}
      </p>
    );
  }
  return null;
}

/**
 * No password field anywhere on this screen, by design: the invited person
 * sets their own from the emailed link, so a password is never typed, stored
 * or read by anyone but its owner.
 */
export function InviteMemberForm() {
  const [state, action, pending] = useActionState<TeamState, FormData>(inviteMember, {});

  return (
    <form action={action} className="space-y-4 bg-sheet p-5 shadow-[0_0_0_1px_var(--color-rule)]">
      <h2 className="text-[1.05rem] font-semibold">নতুন সদস্য</h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-[0.85rem] font-medium text-navy-soft">নাম</span>
          <input name="full_name" required className={`mt-1.5 ${input}`} />
        </label>

        <label className="block">
          <span className="text-[0.85rem] font-medium text-navy-soft">ইমেইল</span>
          <input name="email" type="email" autoComplete="off" required className={`mt-1.5 ${input}`} />
        </label>
      </div>

      <label className="block max-w-[14rem]">
        <span className="text-[0.85rem] font-medium text-navy-soft">ভূমিকা</span>
        <select name="role" defaultValue="editor" className={`mt-1.5 ${input}`}>
          <option value="editor">এডিটর</option>
          <option value="admin">অ্যাডমিন</option>
        </select>
      </label>

      <p className="text-[0.85rem] leading-relaxed text-navy-soft">
        এডিটর লেখা তৈরি ও প্রকাশ করতে পারেন। অ্যাডমিন এর সঙ্গে সদস্যও যোগ-বিয়োগ করতে পারেন।
        <br />
        ইমেইলে একটি লিংক যাবে; সেখান থেকে তিনি নিজের পাসওয়ার্ড ঠিক করবেন। পাসওয়ার্ড আপনি দেখতে পাবেন না।
      </p>

      <Notice state={state} />

      <button
        type="submit"
        disabled={pending}
        className="bg-navy-deep px-4 py-2.5 text-[0.95rem] font-medium text-sheet transition-colors hover:bg-teal-deep disabled:opacity-60"
      >
        {pending ? "পাঠানো হচ্ছে…" : "আমন্ত্রণ পাঠান"}
      </button>
    </form>
  );
}

/** Send a fresh link when the first one expired or never arrived. */
export function ResendInviteButton({ email }: { email: string }) {
  const [state, action, pending] = useActionState<TeamState, FormData>(resendInvite, {});

  return (
    <form action={action} className="space-y-1">
      <input type="hidden" name="email" value={email} />
      <button
        type="submit"
        disabled={pending || !email}
        className="text-[0.85rem] text-navy-soft underline underline-offset-2 hover:text-teal-deep disabled:opacity-50"
      >
        {pending ? "পাঠানো হচ্ছে…" : "লিংক পাঠান"}
      </button>
      <Notice state={state} />
    </form>
  );
}

/** Deleting a login is not undoable, so it asks first. */
export function RemoveMemberButton({ name }: { name: string }) {
  return (
    <button
      type="submit"
      onClick={(e) => {
        if (!confirm(`${name} — এই অ্যাকাউন্টটি মুছে ফেলবেন? আর ফেরানো যাবে না।`)) e.preventDefault();
      }}
      className="text-[0.85rem] text-overprint hover:underline"
    >
      সরান
    </button>
  );
}
