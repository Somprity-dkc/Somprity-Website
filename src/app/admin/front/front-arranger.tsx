"use client";

// Arranging the front page: four slots you drag into order, filled from
// everything the site has published.
//
// Slot 1 is the big lead; 2-4 are the three cards beside it. Each row says
// which position it is in words, and slot 1 carries a teal outline, because a
// list of four identical rows gives no clue which one becomes the headline.
//
// Drag uses the browser's own HTML5 drag events; no drag library. Every drag
// also has a keyboard equivalent (উপরে / নিচে), because a page arranged only by
// mouse is a page some editors cannot arrange at all.

import Image from "next/image";
import { useActionState, useMemo, useRef, useState } from "react";
import { GripVertical, Plus, X } from "lucide-react";
import { arrangeFront, type ArrangeState } from "./actions";
import { boxed } from "@/components/admin/editor";

export type Candidate = {
  key: string;
  kind: "incident" | "post" | "fact_check";
  id: string;
  title: string;
  label: string;
  cover: string | null;
  slot: number | null;
};

const SLOT_BN = ["১", "২", "৩", "৪"];
const SLOT_NOTE = [
  "বড় লিড — উপরে বড় ছবি ও শিরোনাম",
  "পাশের প্রথম কার্ড",
  "পাশের দ্বিতীয় কার্ড",
  "পাশের তৃতীয় কার্ড",
];

export function FrontArranger({ all }: { all: Candidate[] }) {
  const [state, action, pending] = useActionState<ArrangeState, FormData>(arrangeFront, {});

  const initial = useMemo(
    () =>
      all
        .filter((c) => c.slot != null)
        .sort((a, b) => (a.slot ?? 0) - (b.slot ?? 0))
        .slice(0, 4),
    [all],
  );
  const [slots, setSlots] = useState<Candidate[]>(initial);
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("");
  const dragFrom = useRef<number | null>(null);

  const chosen = new Set(slots.map((s) => s.id));
  const pool = all
    .filter((c) => !chosen.has(c.id))
    .filter((c) => (kind ? c.kind === kind : true))
    .filter((c) => (query.trim() ? c.title.includes(query.trim()) : true))
    .slice(0, 40);

  const move = (from: number, to: number) => {
    if (to < 0 || to >= slots.length || from === to) return;
    setSlots((prev) => {
      const next = [...prev];
      const [row] = next.splice(from, 1);
      next.splice(to, 0, row);
      return next;
    });
  };

  const add = (c: Candidate) => setSlots((prev) => (prev.length >= 4 ? prev : [...prev, c]));
  const remove = (i: number) => setSlots((prev) => prev.filter((_, n) => n !== i));

  return (
    <form action={action} className="grid gap-8 pb-28 lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-10 lg:pb-0">
      {/* The arrangement is the order of these fields, so the browser posts it for us. */}
      {slots.map((s) => (
        <input key={s.key} type="hidden" name="slot" value={`${s.kind}:${s.id}`} />
      ))}

      <div className="min-w-0">
        {state.error ? (
          <p role="alert" className="mb-5 border-l-2 border-overprint bg-sheet px-3 py-2.5 text-[0.9rem] text-overprint">
            {state.error}
          </p>
        ) : null}
        {state.ok ? (
          <p role="status" className="mb-5 border-l-2 border-teal bg-sheet px-3 py-2.5 text-[0.9rem] text-teal-deep">
            প্রথম পাতা সাজানো হয়েছে।
          </p>
        ) : null}

        <p className="mb-5 max-w-[60ch] text-[0.9rem] leading-relaxed text-navy-soft">
          উপরের ঘরটি সাইটের বড় লিড, নিচের তিনটি তার পাশের কার্ড। সারি টেনে ক্রম বদলান, ডান পাশ থেকে নতুন লেখা
          যোগ করুন। খালি ঘর থাকলে সাইট নিজে থেকেই সর্বশেষ লেখা বসাবে।
        </p>

        <ol className="space-y-3">
          {slots.map((s, i) => (
            <li
              key={s.key}
              draggable
              onDragStart={() => {
                dragFrom.current = i;
              }}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (dragFrom.current !== null) move(dragFrom.current, i);
                dragFrom.current = null;
              }}
              className={`flex items-center gap-3 rounded-[3px] border bg-sheet p-3 ${
                i === 0 ? "border-teal" : "border-rule"
              }`}
            >
              <GripVertical size={16} className="shrink-0 cursor-grab text-navy-soft" aria-hidden />

              <span className="relative hidden shrink-0 overflow-hidden bg-sheet-2 sm:block sm:h-14 sm:w-24">
                {s.cover ? <Image src={s.cover} alt="" fill sizes="96px" className="object-cover" unoptimized /> : null}
              </span>

              <span className="min-w-0 flex-1">
                <span className="block text-[0.76rem] text-navy-soft">
                  স্লট {SLOT_BN[i]} · {SLOT_NOTE[i]}
                </span>
                <span className="mt-0.5 block truncate text-[0.95rem] font-medium">{s.title}</span>
                <span className="block text-[0.78rem] text-navy-soft">{s.label}</span>
              </span>

              <span className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => move(i, i - 1)}
                  disabled={i === 0}
                  aria-label="উপরে তুলুন"
                  className="rounded-[3px] border border-rule px-2 py-1 text-[0.8rem] disabled:opacity-35"
                >
                  ↑
                </button>
                <button
                  type="button"
                  onClick={() => move(i, i + 1)}
                  disabled={i === slots.length - 1}
                  aria-label="নিচে নামান"
                  className="rounded-[3px] border border-rule px-2 py-1 text-[0.8rem] disabled:opacity-35"
                >
                  ↓
                </button>
                <button
                  type="button"
                  onClick={() => remove(i)}
                  aria-label="প্রথম পাতা থেকে সরান"
                  className="p-1.5 text-navy-soft hover:text-overprint"
                >
                  <X size={15} />
                </button>
              </span>
            </li>
          ))}

          {Array.from({ length: 4 - slots.length }).map((_, n) => (
            <li
              key={`empty-${n}`}
              className="rounded-[3px] border border-dashed border-rule px-3 py-5 text-[0.85rem] text-navy-soft"
            >
              স্লট {SLOT_BN[slots.length + n]} খালি — {SLOT_NOTE[slots.length + n]}। সাইট নিজে থেকে সর্বশেষ লেখা
              বসাবে।
            </li>
          ))}
        </ol>

        <div className="mt-6 hidden items-center gap-3 lg:flex">
          <button
            type="submit"
            disabled={pending}
            className="rounded-[3px] bg-navy-deep px-5 py-2.5 text-[0.95rem] font-medium text-sheet hover:bg-teal-deep disabled:opacity-60"
          >
            {pending ? "সাজানো হচ্ছে…" : "প্রথম পাতা সাজান"}
          </button>
          <a href="/" target="_blank" rel="noreferrer" className="text-[0.9rem] text-teal-deep no-underline hover:text-orange-ink">
            সাইটে দেখুন ↗
          </a>
        </div>
      </div>

      <aside className="lg:border-l lg:border-rule lg:pl-6">
        <h2 className="text-[0.95rem] font-semibold">যোগ করুন</h2>
        <p className="mt-1 text-[0.8rem] text-navy-soft">প্রকাশিত যেকোনো লেখা, ঘটনা বা ফ্যাক্ট-চেক।</p>

        <div className="mt-3 space-y-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="শিরোনাম খুঁজুন"
            className={boxed}
          />
          <select value={kind} onChange={(e) => setKind(e.target.value)} className={boxed}>
            <option value="">সব ধরন</option>
            <option value="incident">ঘটনা ও সম্প্রীতি</option>
            <option value="fact_check">ফ্যাক্ট-চেক</option>
            <option value="post">লেখা ও ভিডিও</option>
          </select>
        </div>

        <ul className="mt-3 max-h-[28rem] space-y-1 overflow-y-auto">
          {pool.length === 0 ? (
            <li className="py-4 text-[0.88rem] text-navy-soft">কিছু পাওয়া যায়নি।</li>
          ) : (
            pool.map((c) => (
              <li key={c.key}>
                <button
                  type="button"
                  onClick={() => add(c)}
                  disabled={slots.length >= 4}
                  className="flex w-full items-start gap-2 rounded-[3px] px-2 py-1.5 text-left hover:bg-sheet disabled:opacity-40"
                >
                  <Plus size={14} className="mt-1 shrink-0 text-teal-deep" aria-hidden />
                  <span className="min-w-0">
                    <span className="block truncate text-[0.88rem]">{c.title}</span>
                    <span className="block text-[0.76rem] text-navy-soft">{c.label}</span>
                  </span>
                </button>
              </li>
            ))
          )}
        </ul>
        {slots.length >= 4 ? (
          <p className="mt-2 text-[0.78rem] text-navy-soft">চারটি ঘরই ভরা। যোগ করতে আগে একটি সরান।</p>
        ) : null}
      </aside>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-rule bg-paper/95 px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden">
        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-[3px] bg-navy-deep px-4 py-2.5 text-[0.95rem] font-medium text-sheet disabled:opacity-60"
        >
          {pending ? "সাজানো হচ্ছে…" : "প্রথম পাতা সাজান"}
        </button>
      </div>
    </form>
  );
}
