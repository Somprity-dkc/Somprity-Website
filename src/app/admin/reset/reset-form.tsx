"use client";

import { useActionState } from "react";
import { updatePassword, type AuthState } from "../actions";
import { boxed } from "@/components/admin/editor";

export function ResetForm({ email }: { email: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(updatePassword, {});

  return (
    <form action={action} className="space-y-4">
      {/* The account is named plainly: a password form that does not say whose
          account it belongs to is how the wrong password gets changed. */}
      <p className="border-l-2 border-teal bg-sheet px-3 py-2.5 text-[0.9rem] leading-relaxed">
        <span className="block text-[0.8rem] text-navy-soft">যে অ্যাকাউন্টের পাসওয়ার্ড বদলাচ্ছে</span>
        <span className="font-medium">{email}</span>
      </p>
      <p className="text-[0.85rem] text-navy-soft">
        এটি আপনার অ্যাকাউন্ট না হলে এখানে পাসওয়ার্ড দেবেন না — লগআউট করে লিংকটি আবার খুলুন।
      </p>

      {state.error ? (
        <p role="alert" className="border-l-2 border-overprint bg-sheet px-3 py-2.5 text-[0.9rem] text-overprint">
          {state.error}
        </p>
      ) : null}

      <label className="block">
        <span className="text-[0.82rem] font-medium text-navy-soft">নতুন পাসওয়ার্ড</span>
        <input
          type="password"
          name="password"
          required
          minLength={8}
          autoComplete="new-password"
          className={`${boxed} mt-1.5`}
        />
        <span className="mt-1 block text-[0.78rem] text-navy-soft">অন্তত ৮ অক্ষর।</span>
      </label>

      <label className="block">
        <span className="text-[0.82rem] font-medium text-navy-soft">আবার লিখুন</span>
        <input
          type="password"
          name="confirm"
          required
          minLength={8}
          autoComplete="new-password"
          className={`${boxed} mt-1.5`}
        />
      </label>

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-[3px] bg-navy-deep px-4 py-2.5 text-[0.95rem] font-medium text-sheet hover:bg-teal-deep disabled:opacity-60"
      >
        {pending ? "সংরক্ষণ হচ্ছে…" : "পাসওয়ার্ড সংরক্ষণ করুন"}
      </button>
    </form>
  );
}
