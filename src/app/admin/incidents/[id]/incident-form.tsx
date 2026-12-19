"use client";

import Link from "next/link";
import { useActionState } from "react";
import { saveIncident, deleteIncident, type SaveState } from "../actions";
import { Card, Field, input } from "@/components/admin/ui";
import { SourcesField } from "@/components/admin/sources-field";
import { ImageField } from "@/components/admin/image-field";
import { LeadField } from "@/components/admin/lead-field";
import meta from "@/data/bd-meta.json";
import type { IncidentWithSources } from "@/lib/supabase/types";

const VERIFICATION: [string, string][] = [
  ["awaiting", "যাচাই চলছে"],
  ["verified", "যাচাইকৃত"],
  ["false", "ভুয়া"],
  ["misleading", "বিভ্রান্তিকর"],
];

const districts = [...meta.districts].sort((a, b) => a.bn.localeCompare(b.bn, "bn"));

export function IncidentForm({ incident }: { incident: IncidentWithSources | null }) {
  const [state, action, pending] = useActionState<SaveState, FormData>(saveIncident, {});
  const i = incident;
  const sources = (i?.incident_sources ?? []).slice().sort((a, b) => a.sort - b.sort);

  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="id" value={i?.id ?? ""} />

      {state.error ? (
        <p role="alert" className="border-l-2 border-overprint bg-sheet p-3 text-[0.9rem] text-overprint">
          {state.error}
        </p>
      ) : null}
      {state.ok ? (
        <p role="status" className="border-l-2 border-teal bg-sheet p-3 text-[0.9rem] text-teal-deep">
          সংরক্ষিত হয়েছে।
        </p>
      ) : null}

      <Card title="মূল তথ্য">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="স্লাগ" hint="URL-এ যা দেখা যাবে। পরে বদলালে পুরোনো লিংক ভাঙবে।">
            <input name="slug" defaultValue={i?.slug ?? ""} required className={input} />
          </Field>

          <Field label="ধরন">
            <select name="kind" defaultValue={i?.kind ?? "incident"} className={input}>
              <option value="incident">ঘটনা</option>
              <option value="harmony">সম্প্রীতির গল্প</option>
            </select>
          </Field>

          <Field label="শিরোনাম (বাংলা)" wide>
            <input name="title_bn" defaultValue={i?.title_bn ?? ""} required className={input} />
          </Field>

          <Field label="Title (English)" wide>
            <input name="title_en" defaultValue={i?.title_en ?? ""} className={input} />
          </Field>

          <Field label="সারসংক্ষেপ (বাংলা)" wide>
            <textarea name="summary_bn" rows={3} defaultValue={i?.summary_bn ?? ""} className={input} />
          </Field>

          <Field label="Summary (English)" wide>
            <textarea name="summary_en" rows={3} defaultValue={i?.summary_en ?? ""} className={input} />
          </Field>

          <Field label="কভার ছবি" wide>
            <ImageField name="cover_image" defaultValue={i?.cover_image} />
          </Field>
        </div>
      </Card>

      <Card title="স্থান ও সময়">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="জেলা" hint="জেলার চেয়ে নির্দিষ্ট কোনো অবস্থান কখনো সংরক্ষণ করা হয় না।">
            <select name="district_code" defaultValue={i?.district_code ?? ""} className={input}>
              <option value="">— জেলা বাছুন —</option>
              {districts.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.bn}
                </option>
              ))}
            </select>
          </Field>

          <Field label="মাস" hint="তারিখ নয়, কেবল মাস।">
            <input
              type="month"
              name="occurred_month"
              defaultValue={(i?.occurred_on ?? "").slice(0, 7)}
              required
              className={input}
            />
          </Field>

          <Field label="যাচাইয়ের অবস্থা">
            <select name="verification" defaultValue={i?.verification ?? "awaiting"} className={input}>
              {VERIFICATION.map(([v, label]) => (
                <option key={v} value={v}>
                  {label}
                </option>
              ))}
            </select>
          </Field>
        </div>
      </Card>

      <Card title="সূত্র">
        <SourcesField initial={sources} />
      </Card>

      <Card title="প্রকাশ">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="অবস্থা">
            <select name="status" defaultValue={i?.status ?? "draft"} className={input}>
              <option value="draft">খসড়া</option>
              <option value="published">প্রকাশিত</option>
            </select>
          </Field>

          <label className="flex items-center gap-2 self-end pb-2 text-[0.9rem]">
            <input type="checkbox" name="is_sample" defaultChecked={i?.is_sample ?? false} />
            নমুনা কনটেন্ট (সাইটে “নমুনা” লেবেল দেখাবে)
          </label>
          <LeadField kind="incident" isLead={i?.is_lead ?? false} order={i?.lead_order ?? null} />
        </div>
      </Card>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="bg-navy-deep px-5 py-2.5 text-[0.95rem] font-medium text-sheet hover:bg-teal-deep disabled:opacity-60"
        >
          {pending ? "সংরক্ষণ হচ্ছে…" : "সংরক্ষণ করুন"}
        </button>

        <Link href="/admin/incidents" className="px-2 text-[0.92rem] text-navy-soft no-underline hover:text-navy">
          বাতিল
        </Link>

        {i ? (
          <>
            <Link
              href={`/incidents/${i.slug}`}
              target="_blank"
              className="px-2 text-[0.92rem] text-teal-deep no-underline hover:text-orange-ink"
            >
              সাইটে দেখুন ↗
            </Link>
            <button
              formAction={deleteIncident}
              formNoValidate
              onClick={(e) => {
                if (!confirm("এই ঘটনাটি স্থায়ীভাবে মুছে যাবে। নিশ্চিত?")) e.preventDefault();
              }}
              className="ml-auto text-[0.9rem] text-overprint hover:underline"
            >
              মুছে ফেলুন
            </button>
          </>
        ) : null}
      </div>
    </form>
  );
}
