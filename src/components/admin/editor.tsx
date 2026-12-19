// Editor chrome: the shape of a story being composed, not a stack of boxes.
//
// Borrowed from the CTG Post Bangla admin's "প্রথম পাতা" layout — the story on
// a reading measure, everything that files it (status, cover, district, lead)
// in a column of its own — but set in Somprity's ink: flat light ground,
// hairline rules, 3px radius, and the verification colours that already mean
// something to a reader on the public site.
//
// Bangla is never uppercased or letter-spaced here. Labels carry weight and
// size instead, because tracking breaks conjuncts and matras.

import Link from "next/link";
import type { ReactNode } from "react";

/** Transparent field on a single bottom rule, so a form reads as ruled paper. */
export const ruled =
  "w-full border-0 border-b border-rule bg-transparent px-0 py-1.5 text-[0.95rem] outline-none " +
  "transition-colors focus:border-teal focus:border-b-2 focus:pb-[calc(0.375rem-1px)] disabled:opacity-60";

/** Boxed field, for the filing column where controls sit close together. */
export const boxed =
  "w-full rounded-[3px] border border-rule bg-sheet px-2.5 py-1.5 text-[0.9rem] outline-none " +
  "transition-colors focus:border-teal disabled:opacity-60";

export function EditorLayout({ story, filing }: { story: ReactNode; filing: ReactNode }) {
  return (
    <div className="grid gap-8 pb-28 lg:grid-cols-[minmax(0,1fr)_19rem] lg:gap-10 lg:pb-0">
      {/* 68ch keeps Bangla lines at a readable measure while composing. */}
      <div className="min-w-0 max-w-[68ch] space-y-7">{story}</div>
      <aside className="space-y-6 lg:border-l lg:border-rule lg:pl-6">
        <div className="lg:sticky lg:top-6 lg:space-y-6">{filing}</div>
      </aside>
    </div>
  );
}

/** A run of fields under a quiet heading, closed by a hairline. */
export function Block({ title, hint, children }: { title?: string; hint?: string; children: ReactNode }) {
  return (
    <section className="border-b border-rule pb-6 last:border-b-0 last:pb-0">
      {title ? <h2 className="mb-1 text-[0.95rem] font-semibold text-navy">{title}</h2> : null}
      {hint ? <p className="mb-3 text-[0.8rem] text-navy-soft">{hint}</p> : <div className="mb-3" />}
      {children}
    </section>
  );
}

/** One labelled control in the filing column. */
export function Filed({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="text-[0.8rem] font-medium text-navy-soft">{label}</span>
      <span className="mt-1.5 block">{children}</span>
      {hint ? <span className="mt-1 block text-[0.76rem] leading-[1.45] text-navy-soft">{hint}</span> : null}
    </label>
  );
}

/** A labelled field on the composing side, where the label can be quieter still. */
export function Line({
  label,
  hint,
  children,
  lang,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
  /** "en" tips the label into Latin type without touching the Bangla ones. */
  lang?: "bn" | "en";
}) {
  return (
    <label className="block">
      <span className={`text-[0.8rem] font-medium text-navy-soft ${lang === "en" ? "italic" : ""}`}>{label}</span>
      <span className="mt-1 block">{children}</span>
      {hint ? <span className="mt-1 block text-[0.76rem] text-navy-soft">{hint}</span> : null}
    </label>
  );
}

const STAMP: Record<string, string> = {
  published: "border-teal text-teal-deep",
  draft: "border-orange text-orange-ink",
};

/** Draft or live, stated once and plainly, at the head of the filing column. */
export function Stamp({ status }: { status: string }) {
  const live = status === "published";
  return (
    <span
      className={`inline-block rounded-[3px] border-[1.5px] px-2 py-0.5 text-[0.78rem] font-medium ${
        STAMP[live ? "published" : "draft"]
      }`}
    >
      {live ? "প্রকাশিত" : "খসড়া"}
    </span>
  );
}

/**
 * Headline, set in the display face at headline size — you compose what readers
 * see. A textarea rather than an input so a long Bangla headline wraps instead
 * of scrolling out of sight on a phone; Enter is swallowed, because a newline
 * in a headline would reach the public page.
 */
export function Headline(props: React.ComponentProps<"textarea">) {
  return (
    <textarea
      rows={2}
      {...props}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.preventDefault();
        props.onKeyDown?.(e);
      }}
      className="w-full resize-none border-0 border-b border-rule bg-transparent px-0 py-2 font-display text-[1.45rem] font-normal leading-[1.3] text-navy outline-none transition-colors placeholder:text-navy-soft/55 focus:border-teal focus:border-b-2 focus:pb-[calc(0.5rem-1px)] sm:text-[1.8rem]"
    />
  );
}

/** A claim runs longer than a headline and must wrap, so it gets a textarea at the same size. */
export function HeadlineArea(props: React.ComponentProps<"textarea">) {
  return (
    <textarea
      {...props}
      className="w-full resize-y border-0 border-b border-rule bg-transparent px-0 py-2 font-display text-[1.45rem] font-normal leading-[1.35] text-navy outline-none transition-colors placeholder:text-navy-soft/55 focus:border-teal focus:border-b-2 focus:pb-[calc(0.5rem-1px)] sm:text-[1.65rem]"
    />
  );
}

/** The standfirst sits a step below the headline and a step above the body. */
export function Standfirst(props: React.ComponentProps<"textarea">) {
  return (
    <textarea
      {...props}
      className="w-full resize-y border-0 border-b border-rule bg-transparent px-0 py-2 text-[1.02rem] leading-[1.6] text-navy-soft outline-none transition-colors placeholder:text-navy-soft/55 focus:border-teal focus:border-b-2 focus:pb-[calc(0.5rem-1px)]"
    />
  );
}

/** Body copy, on the sheet rather than the page ground so the writing area reads as paper. */
export function Body(props: React.ComponentProps<"textarea">) {
  return (
    <textarea
      {...props}
      className="w-full resize-y rounded-[3px] border border-rule bg-sheet p-3 text-[0.98rem] leading-[1.75] text-navy outline-none transition-colors focus:border-teal"
    />
  );
}

export function Alerts({ error, ok }: { error?: string; ok?: boolean }) {
  if (!error && !ok) return null;
  return (
    <div className="mb-6">
      {error ? (
        <p role="alert" className="border-l-2 border-overprint bg-sheet px-3 py-2.5 text-[0.9rem] text-overprint">
          {error}
        </p>
      ) : null}
      {ok ? (
        <p role="status" className="border-l-2 border-teal bg-sheet px-3 py-2.5 text-[0.9rem] text-teal-deep">
          সংরক্ষিত হয়েছে।
        </p>
      ) : null}
    </div>
  );
}

/**
 * The publish control: one primary action filling the filing column, with the
 * quiet ones under it. On phones it also pins to the bottom of the screen, so
 * a reporter filing one-handed never scrolls to find save.
 */
export function PublishActions({
  pending,
  cancelHref,
  viewHref,
  onDelete,
  deleteLabel,
}: {
  pending: boolean;
  cancelHref: string;
  viewHref?: string;
  onDelete?: ReactNode;
  deleteLabel?: string;
}) {
  return (
    <>
      <div className="space-y-3">
        <button
          type="submit"
          disabled={pending}
          className="hidden w-full rounded-[3px] bg-navy-deep px-4 py-2.5 text-[0.95rem] font-medium text-sheet transition-colors hover:bg-teal-deep disabled:opacity-60 lg:block"
        >
          {pending ? "সংরক্ষণ হচ্ছে…" : "সংরক্ষণ করুন"}
        </button>

        <div className="flex items-center justify-between text-[0.88rem]">
          <Link href={cancelHref} className="text-navy-soft no-underline hover:text-navy">
            বাতিল
          </Link>
          {viewHref ? (
            <a
              href={viewHref}
              target="_blank"
              rel="noreferrer"
              className="text-teal-deep no-underline hover:text-orange-ink"
            >
              সাইটে দেখুন ↗
            </a>
          ) : null}
        </div>

        {onDelete ? (
          <div className="border-t border-rule pt-3">
            {onDelete}
            {deleteLabel ? <p className="mt-1 text-[0.76rem] text-navy-soft">{deleteLabel}</p> : null}
          </div>
        ) : null}
      </div>

      {/* Phones: the primary action follows you down the page. */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-rule bg-paper/95 px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden">
        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-[3px] bg-navy-deep px-4 py-2.5 text-[0.95rem] font-medium text-sheet disabled:opacity-60"
        >
          {pending ? "সংরক্ষণ হচ্ছে…" : "সংরক্ষণ করুন"}
        </button>
      </div>
    </>
  );
}
