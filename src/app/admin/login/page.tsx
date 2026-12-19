import { connection } from "next/server";
import { LoginForm } from "./login-form";
import { hasSupabase } from "@/lib/supabase/env";

// The admin is per-request and behind a login: it is never prerendered.
export const instant = false;

export default async function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  await connection();
  const { next } = await searchParams;
  return (
    <main className="grid min-h-dvh place-items-center px-5 py-12">
      <div className="w-full max-w-[25rem]">
        <div className="mb-6">
          <p className="text-[0.8rem] font-medium tracking-wide text-navy-soft">সম্প্রীতি</p>
          <h1 className="mt-1 text-[1.75rem] leading-tight font-semibold">অ্যাডমিন লগইন</h1>
        </div>

        {hasSupabase ? (
          <LoginForm next={typeof next === "string" ? next : "/admin"} />
        ) : (
          <p className="border-l-2 border-orange bg-sheet p-4 text-[0.95rem] leading-relaxed">
            ডেটাবেজ এখনো যুক্ত হয়নি। <code className="text-[0.85em]">.env.local</code> ফাইলে Supabase কী বসালে লগইন কাজ করবে।
          </p>
        )}
      </div>
    </main>
  );
}
