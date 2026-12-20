import Link from "next/link";
import { connection } from "next/server";

// Carries a one-time credential in its query string: never prerendered, never
// cached, never shared between visitors.
export const instant = false;

/**
 * The door an invite or reset link opens onto.
 *
 * It deliberately does nothing on arrival. The link carries a single-use
 * credential, and anything that fetches the URL before its owner does will
 * destroy it — WhatsApp fetches links to build preview cards, and mail
 * scanners follow them too. While the credential was spent on GET, the preview
 * bot spent it first and the person tapping the link was told it had expired.
 *
 * So the credential sits in a hidden field until somebody presses the button,
 * and /admin/reset/confirm/go spends it on POST. Bots do not press buttons.
 */
export default async function ConfirmPage({ searchParams }: PageProps<"/admin/reset/confirm">) {
  await connection();
  const sp = await searchParams;

  const code = one(sp.code);
  const tokenHash = one(sp.token_hash);
  const type = one(sp.type);

  if (!code && !tokenHash) {
    return (
      <Shell>
        <p className="border-l-2 border-overprint bg-sheet p-4 text-[0.95rem] leading-relaxed">
          এই লিংকে কোনো কোড নেই। আপনাকে যিনি যুক্ত করেছেন, তাঁকে নতুন একটি লিংক পাঠাতে বলুন।
        </p>
        <Link href="/admin/login" className="mt-4 inline-block text-[0.92rem] text-teal-deep no-underline">
          লগইন পাতায় যান
        </Link>
      </Shell>
    );
  }

  return (
    <Shell>
      <p className="text-[0.95rem] leading-relaxed text-navy-soft">
        পাসওয়ার্ড ঠিক করতে নিচের বোতামে চাপ দিন। লিংকটি একবারই ব্যবহার করা যায়, তাই বোতামে চাপ দেওয়ার
        পর এই লিংক আর কাজ করবে না।
      </p>
      <form action="/admin/reset/confirm/go" method="post" className="mt-6">
        {code ? <input type="hidden" name="code" value={code} /> : null}
        {tokenHash ? <input type="hidden" name="token_hash" value={tokenHash} /> : null}
        {type ? <input type="hidden" name="type" value={type} /> : null}
        <button
          type="submit"
          className="w-full bg-navy px-4 py-3 text-[0.95rem] font-medium text-sheet transition-opacity hover:opacity-90"
        >
          পাসওয়ার্ড সেট করুন
        </button>
      </form>
      <p className="mt-4 text-[0.85rem] leading-relaxed text-navy-soft">
        এই ব্রাউজারে অন্য কেউ লগইন করা থাকলে তিনি লগআউট হয়ে যাবেন।
      </p>
    </Shell>
  );
}

function one(value: string | string[] | undefined) {
  if (typeof value === "string") return value;
  if (Array.isArray(value) && typeof value[0] === "string") return value[0];
  return "";
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-dvh place-items-center px-5 py-12">
      <div className="w-full max-w-[25rem]">
        <div className="mb-6">
          <p className="text-[0.8rem] font-medium tracking-wide text-navy-soft">সম্প্রীতি</p>
          <h1 className="mt-1 text-[1.75rem] leading-tight font-semibold">নতুন পাসওয়ার্ড</h1>
        </div>
        {children}
      </div>
    </main>
  );
}
