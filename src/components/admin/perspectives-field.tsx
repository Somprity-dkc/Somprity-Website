"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { boxed } from "./editor";

const FAITHS: [string, string][] = [
  ["islam", "ইসলাম"],
  ["hindu", "হিন্দু"],
  ["buddhist", "বৌদ্ধ"],
  ["christian", "খ্রিষ্টান"],
];

type Row = { faith: string; text_bn: string; text_en: string };
const blank: Row = { faith: "islam", text_bn: "", text_en: "" };

/** One short passage per faith, shown side by side on the fact-check page. */
export function PerspectivesField({ initial }: { initial: Row[] }) {
  const [rows, setRows] = useState<Row[]>(initial.length ? initial : []);

  const set = (i: number, patch: Partial<Row>) =>
    setRows((r) => r.map((row, n) => (n === i ? { ...row, ...patch } : row)));

  return (
    <div className="space-y-3">
      {rows.map((row, i) => (
        <div key={i} className="grid gap-2 rounded-[3px] border border-rule bg-paper p-3 sm:grid-cols-[9rem_minmax(0,1fr)_auto]">
          <select
            name="perspective_faith"
            value={row.faith}
            onChange={(e) => set(i, { faith: e.target.value })}
            className={`${boxed} self-start`}
          >
            {FAITHS.map(([v, label]) => (
              <option key={v} value={v}>
                {label}
              </option>
            ))}
          </select>

          <div className="space-y-2">
            <textarea
              name="perspective_text_bn"
              rows={2}
              value={row.text_bn}
              onChange={(e) => set(i, { text_bn: e.target.value })}
              placeholder="বাংলা পাঠ"
              className={boxed}
            />
            <textarea
              name="perspective_text_en"
              rows={2}
              value={row.text_en}
              onChange={(e) => set(i, { text_en: e.target.value })}
              placeholder="English text"
              className={boxed}
            />
          </div>

          <button
            type="button"
            onClick={() => setRows((r) => r.filter((_, n) => n !== i))}
            aria-label="এই অংশটি সরান"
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
        + আরেকটি ধর্মের দৃষ্টিভঙ্গি
      </button>
    </div>
  );
}
