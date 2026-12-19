"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { boxed } from "./editor";
import type { SourceRow } from "@/lib/supabase/types";

const KINDS: [string, string][] = [
  ["news", "সংবাদ"],
  ["social", "সোশ্যাল পোস্ট"],
  ["archive", "আর্কাইভ"],
  ["interview", "সাক্ষাৎকার"],
  ["official", "দাপ্তরিক"],
  ["reverse", "রিভার্স ইমেজ"],
];

type Row = Pick<SourceRow, "kind" | "title_bn" | "title_en" | "url">;
const blank: Row = { kind: "news", title_bn: "", title_en: "", url: "" };

/** Repeater. Rows post as parallel arrays; the server action zips them by index. */
export function SourcesField({ initial }: { initial: Row[] }) {
  const [rows, setRows] = useState<Row[]>(initial.length ? initial : [blank]);

  const set = (i: number, patch: Partial<Row>) =>
    setRows((r) => r.map((row, n) => (n === i ? { ...row, ...patch } : row)));

  return (
    <div className="space-y-3">
      {rows.map((row, i) => (
        <div key={i} className="grid gap-2 rounded-[3px] border border-rule bg-paper p-3 sm:grid-cols-[9rem_minmax(0,1fr)_auto]">
          <select
            name="source_kind"
            value={row.kind}
            onChange={(e) => set(i, { kind: e.target.value as Row["kind"] })}
            className={`${boxed} self-start`}
          >
            {KINDS.map(([v, label]) => (
              <option key={v} value={v}>
                {label}
              </option>
            ))}
          </select>

          <div className="space-y-2">
            <input
              name="source_title_bn"
              value={row.title_bn}
              onChange={(e) => set(i, { title_bn: e.target.value })}
              placeholder="সূত্রের শিরোনাম (বাংলা)"
              className={boxed}
            />
            <input
              name="source_title_en"
              value={row.title_en}
              onChange={(e) => set(i, { title_en: e.target.value })}
              placeholder="Source title (English)"
              className={boxed}
            />
            <input
              name="source_url"
              value={row.url ?? ""}
              onChange={(e) => set(i, { url: e.target.value })}
              placeholder="https://…"
              inputMode="url"
              className={boxed}
            />
          </div>

          <button
            type="button"
            onClick={() => setRows((r) => (r.length === 1 ? [blank] : r.filter((_, n) => n !== i)))}
            aria-label="সূত্রটি সরান"
            className="self-start p-2 text-navy-soft hover:text-overprint"
          >
            <Trash2 size={16} />
          </button>
        </div>
      ))}

      <button
        type="button"
        onClick={() => setRows((r) => [...r, blank])}
        className="text-[0.9rem] font-medium text-teal-deep hover:text-orange-ink"
      >
        + আরেকটি সূত্র
      </button>
    </div>
  );
}
