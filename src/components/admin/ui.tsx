// Admin form primitives. Plain inputs on the project's tokens — no component
// library — so the admin stays light and matches the public site's ink.

import type { ReactNode } from "react";

export const input =
  "w-full border border-rule bg-paper px-3 py-2 text-[0.95rem] outline-none focus:border-teal disabled:opacity-60";

export function Field({
  label,
  hint,
  children,
  wide,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <label className={`block ${wide ? "sm:col-span-2" : ""}`}>
      <span className="text-[0.82rem] font-medium text-navy-soft">{label}</span>
      <span className="mt-1.5 block">{children}</span>
      {hint ? <span className="mt-1 block text-[0.78rem] text-navy-soft">{hint}</span> : null}
    </label>
  );
}

export function Card({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className="bg-sheet p-5 shadow-[0_0_0_1px_var(--color-rule)]">
      {title ? <h2 className="mb-4 text-[1.05rem] font-semibold">{title}</h2> : null}
      {children}
    </section>
  );
}

const STATUS_CLASS: Record<string, string> = {
  published: "bg-teal-wash text-teal-deep",
  draft: "bg-sheet-2 text-navy-soft",
};

export function StatusPill({ status }: { status: string }) {
  return (
    <span className={`inline-block px-2 py-0.5 text-[0.78rem] ${STATUS_CLASS[status] ?? STATUS_CLASS.draft}`}>
      {status === "published" ? "প্রকাশিত" : "খসড়া"}
    </span>
  );
}

const SLOT_BN: Record<number, string> = { 1: "১", 2: "২", 3: "৩" };

/** Which front-page lead slot a row holds, so the list shows it at a glance. */
export function LeadBadge({ order }: { order: number }) {
  const first = order === 1;
  return (
    <span
      className={`ml-2 px-1.5 py-0.5 text-[0.74rem] ${first ? "bg-teal-wash text-teal-deep" : "bg-sheet-2 text-navy-soft"}`}
      title={first ? "প্রথম পাতার প্রধান খবর" : "প্রধান খবরের পরের সারিতে"}
    >
      প্রথম পাতা {SLOT_BN[order] ?? order}
    </span>
  );
}

export function EmptyRow({ children }: { children: ReactNode }) {
  return (
    <tr>
      <td colSpan={9} className="px-4 py-10 text-center text-[0.95rem] text-navy-soft">
        {children}
      </td>
    </tr>
  );
}

export function Table({ head, children }: { head: string[]; children: ReactNode }) {
  return (
    <div className="overflow-x-auto bg-sheet shadow-[0_0_0_1px_var(--color-rule)]">
      <table className="w-full border-collapse text-left text-[0.92rem]">
        <thead>
          <tr className="border-b border-rule">
            {head.map((h) => (
              <th key={h} className="px-4 py-3 text-[0.8rem] font-medium text-navy-soft">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}
