"use client";

import { useActionState } from "react";
import { signIn, type AuthState } from "../actions";

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(signIn, {});

  return (
    <form action={action} className="space-y-4 bg-sheet p-6 shadow-[0_0_0_1px_var(--color-rule)]">
      <input type="hidden" name="next" value={next} />

      <label className="block">
        <span className="text-[0.85rem] font-medium text-navy-soft">ইমেইল</span>
        <input
          name="email"
          type="email"
          autoComplete="username"
          required
          className="mt-1.5 w-full border border-rule bg-paper px-3 py-2.5 text-[0.95rem] outline-none focus:border-teal"
        />
      </label>

      <label className="block">
        <span className="text-[0.85rem] font-medium text-navy-soft">পাসওয়ার্ড</span>
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="mt-1.5 w-full border border-rule bg-paper px-3 py-2.5 text-[0.95rem] outline-none focus:border-teal"
        />
      </label>

      {state.error ? (
        <p role="alert" className="border-l-2 border-overprint pl-3 text-[0.9rem] text-overprint">
          {state.error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="w-full bg-navy-deep px-4 py-2.5 text-[0.95rem] font-medium text-sheet transition-colors hover:bg-teal-deep disabled:opacity-60"
      >
        {pending ? "যাচাই হচ্ছে…" : "প্রবেশ করুন"}
      </button>
    </form>
  );
}
