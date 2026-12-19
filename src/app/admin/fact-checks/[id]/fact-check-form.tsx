"use client";

import Link from "next/link";
import { useActionState } from "react";
import { saveFactCheck, deleteFactCheck, type SaveState } from "../actions";
import { Card, Field, input } from "@/components/admin/ui";
import { SourcesField } from "@/components/admin/sources-field";
import { PerspectivesField } from "@/components/admin/perspectives-field";
import { ImageField } from "@/components/admin/image-field";
import type { FactCheckWithSources } from "@/lib/supabase/types";

const VERDICTS: [string, string][] = [
  ["unverified", "অযাচাইকৃত"],
  ["true", "সত্য"],
  ["false", "ভুয়া"],
  ["misleading", "বিভ্রান্তিকর"],
  ["context", "প্রেক্ষাপট দরকার"],
];

const PLATFORMS: [string, string][] = [
  ["", "— নেই —"],
  ["facebook", "Facebook"],
  ["youtube", "YouTube"],
  ["tiktok", "TikTok"],
  ["whatsapp", "WhatsApp"],
];

export function FactCheckForm({ factCheck }: { factCheck: FactCheckWithSources | null }) {
  const [state, action, pending] = useActionState<SaveState, FormData>(saveFactCheck, {});
  const f = factCheck;
  const sources = (f?.fact_check_sources ?? []).slice().sort((a, b) => a.sort - b.sort);

  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="id" value={f?.id ?? ""} />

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

      <Card title="দাবি ও রায়">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="স্লাগ">
            <input name="slug" defaultValue={f?.slug ?? ""} required className={input} />
          </Field>

          <Field label="রায়">
            <select name="verdict" defaultValue={f?.verdict ?? "unverified"} className={input}>
              {VERDICTS.map(([v, label]) => (
                <option key={v} value={v}>
                  {label}
                </option>
              ))}
            </select>
          </Field>

          <Field label="দাবি (বাংলা)" wide>
            <textarea name="claim_bn" rows={2} defaultValue={f?.claim_bn ?? ""} required className={input} />
          </Field>

          <Field label="Claim (English)" wide>
            <textarea name="claim_en" rows={2} defaultValue={f?.claim_en ?? ""} className={input} />
          </Field>

          <Field label="আমরা যা পেয়েছি (বাংলা)" wide>
            <textarea name="finding_bn" rows={3} defaultValue={f?.finding_bn ?? ""} className={input} />
          </Field>

          <Field label="Finding (English)" wide>
            <textarea name="finding_en" rows={3} defaultValue={f?.finding_en ?? ""} className={input} />
          </Field>

          <Field label="কভার ছবি" wide>
            <ImageField name="cover_image" defaultValue={f?.cover_image} />
          </Field>
        </div>
      </Card>

      <Card title="কোথায়, কখন">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="প্ল্যাটফর্ম">
            <select name="platform" defaultValue={f?.platform ?? ""} className={input}>
              {PLATFORMS.map(([v, label]) => (
                <option key={v} value={v}>
                  {label}
                </option>
              ))}
            </select>
          </Field>

          <Field label="মাস">
            <input
              type="month"
              name="occurred_month"
              defaultValue={(f?.occurred_on ?? "").slice(0, 7)}
              className={input}
            />
          </Field>

          <Field label="ট্যাগ" hint="কমা দিয়ে আলাদা করুন। প্রথম ট্যাগটি থিম হিসেবে ব্যবহৃত হয়।" wide>
            <input name="tags" defaultValue={(f?.tags ?? []).join(", ")} className={input} />
          </Field>
        </div>
      </Card>

      <Card title="প্রতিটি ধর্মের দৃষ্টিভঙ্গি">
        <PerspectivesField initial={f?.perspectives ?? []} />
      </Card>

      <Card title="সূত্র">
        <SourcesField initial={sources} />
      </Card>

      <Card title="প্রকাশ">
        <Field label="অবস্থা">
          <select name="status" defaultValue={f?.status ?? "draft"} className={input}>
            <option value="draft">খসড়া</option>
            <option value="published">প্রকাশিত</option>
          </select>
        </Field>
      </Card>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="bg-navy-deep px-5 py-2.5 text-[0.95rem] font-medium text-sheet hover:bg-teal-deep disabled:opacity-60"
        >
          {pending ? "সংরক্ষণ হচ্ছে…" : "সংরক্ষণ করুন"}
        </button>

        <Link href="/admin/fact-checks" className="px-2 text-[0.92rem] text-navy-soft no-underline hover:text-navy">
          বাতিল
        </Link>

        {f ? (
          <>
            <Link
              href={`/fact-checks/${f.slug}`}
              target="_blank"
              className="px-2 text-[0.92rem] text-teal-deep no-underline hover:text-orange-ink"
            >
              সাইটে দেখুন ↗
            </Link>
            <button
              formAction={deleteFactCheck}
              formNoValidate
              onClick={(e) => {
                if (!confirm("এই ফ্যাক্ট-চেকটি স্থায়ীভাবে মুছে যাবে। নিশ্চিত?")) e.preventDefault();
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
