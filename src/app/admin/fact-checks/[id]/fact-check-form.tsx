"use client";

import { useActionState } from "react";
import { saveFactCheck, deleteFactCheck, type SaveState } from "../actions";
import { SourcesField } from "@/components/admin/sources-field";
import { PerspectivesField } from "@/components/admin/perspectives-field";
import { ImageField } from "@/components/admin/image-field";
import { LeadField } from "@/components/admin/lead-field";
import {
  Alerts,
  Block,
  Body,
  EditorLayout,
  Filed,
  HeadlineArea,
  Line,
  PublishActions,
  Stamp,
  boxed,
} from "@/components/admin/editor";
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
    <form action={action}>
      <input type="hidden" name="id" value={f?.id ?? ""} />
      <Alerts error={state.error} ok={state.ok} />

      <EditorLayout
        story={
          <>
            <Block hint="যে দাবিটি ছড়িয়েছে, যতটা সম্ভব তার নিজের ভাষায়।">
              <HeadlineArea
                name="claim_bn"
                rows={2}
                defaultValue={f?.claim_bn ?? ""}
                required
                placeholder="দাবিটি লিখুন"
              />
            </Block>

            <Block title="আমরা যা পেয়েছি" hint="রায়ের ভিত্তি, এক অনুচ্ছেদে।">
              <Body name="finding_bn" rows={5} defaultValue={f?.finding_bn ?? ""} />
            </Block>

            <Block title="English" hint="ইংরেজি না দিলে সাইটের ইংরেজি সংস্করণে বাংলাটিই দেখাবে।">
              <div className="space-y-4">
                <Line label="Claim" lang="en">
                  <Body name="claim_en" rows={2} defaultValue={f?.claim_en ?? ""} />
                </Line>
                <Line label="Finding" lang="en">
                  <Body name="finding_en" rows={4} defaultValue={f?.finding_en ?? ""} />
                </Line>
              </div>
            </Block>

            <Block title="প্রতিটি ধর্মের দৃষ্টিভঙ্গি" hint="এক ধর্মে একটি ছোট অনুচ্ছেদ। পর্যালোচনার আগে প্রকাশ করবেন না।">
              <PerspectivesField initial={f?.perspectives ?? []} />
            </Block>

            <Block title="সূত্র" hint="রায়টি কীসের ভিত্তিতে — পাঠক এগুলোই দেখবেন।">
              <SourcesField initial={sources} />
            </Block>
          </>
        }
        filing={
          <>
            <div className="flex items-center justify-between gap-3">
              <Stamp status={f?.status ?? "draft"} />
              <span className="text-[0.78rem] text-navy-soft">{f ? "সম্পাদনা" : "নতুন"}</span>
            </div>

            <div className="space-y-4">
              <Filed label="অবস্থা">
                <select name="status" defaultValue={f?.status ?? "draft"} className={boxed}>
                  <option value="draft">খসড়া</option>
                  <option value="published">প্রকাশিত</option>
                </select>
              </Filed>

              <Filed label="রায়">
                <select name="verdict" defaultValue={f?.verdict ?? "unverified"} className={boxed}>
                  {VERDICTS.map(([v, label]) => (
                    <option key={v} value={v}>
                      {label}
                    </option>
                  ))}
                </select>
              </Filed>
            </div>

            <div className="border-t border-rule pt-5">
              <Filed label="স্লাগ" hint="URL-এ যা দেখা যাবে। পরে বদলালে পুরোনো লিংক ভাঙবে।">
                <input name="slug" defaultValue={f?.slug ?? ""} required className={boxed} />
              </Filed>
            </div>

            <div className="space-y-4 border-t border-rule pt-5">
              <Filed label="প্ল্যাটফর্ম">
                <select name="platform" defaultValue={f?.platform ?? ""} className={boxed}>
                  {PLATFORMS.map(([v, label]) => (
                    <option key={v} value={v}>
                      {label}
                    </option>
                  ))}
                </select>
              </Filed>

              <Filed label="মাস">
                <input
                  type="month"
                  name="occurred_month"
                  defaultValue={(f?.occurred_on ?? "").slice(0, 7)}
                  className={boxed}
                />
              </Filed>

              <Filed label="ট্যাগ" hint="কমা দিয়ে আলাদা করুন। প্রথম ট্যাগটি থিম হিসেবে ব্যবহৃত হয়।">
                <input name="tags" defaultValue={(f?.tags ?? []).join(", ")} className={boxed} />
              </Filed>
            </div>

            <div className="border-t border-rule pt-5">
              <Filed label="কভার ছবি">
                <ImageField name="cover_image" defaultValue={f?.cover_image} />
              </Filed>
            </div>

            <div className="border-t border-rule pt-5">
              <LeadField kind="fact_check" isLead={f?.is_lead ?? false} order={f?.lead_order ?? null} />
            </div>

            <div className="border-t border-rule pt-5">
              <PublishActions
                pending={pending}
                cancelHref="/admin/fact-checks"
                viewHref={f ? `/fact-checks/${f.slug}` : undefined}
                deleteLabel={f ? "মুছে ফেললে আর ফেরানো যাবে না।" : undefined}
                onDelete={
                  f ? (
                    <button
                      formAction={deleteFactCheck}
                      formNoValidate
                      onClick={(e) => {
                        if (!confirm("এই ফ্যাক্ট-চেকটি স্থায়ীভাবে মুছে যাবে। নিশ্চিত?")) e.preventDefault();
                      }}
                      className="text-[0.88rem] text-overprint hover:underline"
                    >
                      মুছে ফেলুন
                    </button>
                  ) : undefined
                }
              />
            </div>
          </>
        }
      />
    </form>
  );
}
