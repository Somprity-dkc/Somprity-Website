"use client";

// The lead control, shown in both the incident and the post editor.
//
// The checkbox decides whether the story is in the rotation at all, and takes
// effect only when the save succeeds, so an editor cannot pin a story and then
// lose the edit that made it worth pinning. Moving a story that is already
// second or third up to slot 1 is a separate button: re-saving a typo fix on
// the number-two story must not quietly push it onto the front page.
//
// Slots 1-3 are shared across incidents and posts, so the current slot is
// spelled out — otherwise an editor cannot tell "on the page" from "next up".

import Link from "next/link";
import { promoteLead } from "@/app/admin/lead-actions";

const SLOT_BN: Record<number, string> = { 1: "১", 2: "২", 3: "৩", 4: "৪" };

export function LeadField({
  kind,
  isLead,
  order,
}: {
  kind: "incident" | "post" | "fact_check";
  isLead: boolean;
  order: number | null;
}) {
  const pinned = order != null;
  return (
    <div className="pt-1">
      <input type="hidden" name="lead_kind" value={kind} />
      <label className="flex items-start gap-2.5 text-[0.9rem]">
        <input type="checkbox" name="is_lead" defaultChecked={pinned} className="mt-1" />
        <span>
          প্রথম পাতার প্রধান খবর
          <span className="mt-1 block text-[0.8rem] text-navy-soft">
            {order === 1
              ? "এখন প্রথম পাতায় আছে (স্লট ১)।"
              : pinned
                ? `পরের সারিতে আছে (স্লট ${SLOT_BN[order]})।`
                : isLead
                  ? "আগে প্রধান খবর ছিল, এখন কোনো স্লটে নেই।"
                  : "টিক দিয়ে সংরক্ষণ করলে এটি স্লট ১-এ উঠবে, বাকিগুলো এক ধাপ নামবে।"}
          </span>
          <span className="mt-1 block text-[0.8rem] text-navy-soft">
            খসড়া অবস্থাতেও স্লট ধরে রাখা যায়; প্রকাশ না করা পর্যন্ত সাইটে পরের স্লটের খবর দেখাবে। চারটি ঘর একসঙ্গে
            সাজাতে <Link href="/admin/front" className="text-teal-deep">প্রথম পাতা</Link> দেখুন।
          </span>
        </span>
      </label>

      {pinned && order !== 1 ? (
        <button
          formAction={promoteLead}
          formNoValidate
          className="mt-3 border border-rule px-3 py-1.5 text-[0.88rem] text-navy hover:border-teal hover:text-teal-deep"
        >
          স্লট ১-এ তুলুন
        </button>
      ) : null}
    </div>
  );
}
