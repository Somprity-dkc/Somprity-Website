import { signOut } from "../actions";

// The admin is per-request and behind a login: it is never prerendered.
export const instant = false;

export default function NoAccess() {
  return (
    <main className="grid min-h-dvh place-items-center px-5">
      <div className="max-w-[28rem] bg-sheet p-6 shadow-[0_0_0_1px_var(--color-rule)]">
        <h1 className="text-[1.4rem] font-semibold">অনুমতি নেই</h1>
        <p className="mt-2 text-[0.95rem] leading-relaxed text-navy-soft">
          আপনার অ্যাকাউন্টটি আছে, কিন্তু সম্পাদকের তালিকায় যুক্ত নয়। একজন অ্যাডমিনকে জানালে তিনি যুক্ত করে দেবেন।
        </p>
        <form action={signOut} className="mt-5">
          <button type="submit" className="border border-navy px-4 py-2 text-[0.9rem] font-medium">
            সাইন আউট
          </button>
        </form>
      </div>
    </main>
  );
}
