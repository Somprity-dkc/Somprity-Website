"use client";

import { useActionState, useState } from "react";
import { saveIncident, deleteIncident, type SaveState } from "../actions";
import { SourcesField } from "@/components/admin/sources-field";
import { ImageField } from "@/components/admin/image-field";
import { LeadField } from "@/components/admin/lead-field";
import {
  Alerts,
  Block,
  Body,
  EditorLayout,
  Filed,
  Headline,
  Line,
  PublishActions,
  Stamp,
  Standfirst,
  boxed,
  ruled,
} from "@/components/admin/editor";
import { incidentSection } from "@/lib/admin/sections";
import { CATEGORIES } from "@/lib/incident-categories";
import meta from "@/data/bd-meta.json";
import type { IncidentWithSources } from "@/lib/supabase/types";

const VERIFICATION: [string, string][] = [
  ["awaiting", "যাচাই চলছে"],
  ["verified", "যাচাইকৃত"],
  ["false", "ভুয়া"],
  ["misleading", "বিভ্রান্তিকর"],
];

const districts = [...meta.districts].sort((a, b) => a.bn.localeCompare(b.bn, "bn"));

export function IncidentForm({
  incident,
  defaultKind = "incident",
}: {
  incident: IncidentWithSources | null;
  defaultKind?: "incident" | "harmony";
}) {
  const [state, action, pending] = useActionState<SaveState, FormData>(saveIncident, {});
  const [kind, setKind] = useState(incident?.kind ?? defaultKind);
  const i = incident;
  const sources = (i?.incident_sources ?? []).slice().sort((a, b) => a.sort - b.sort);

  return (
    <form action={action}>
      <input type="hidden" name="id" value={i?.id ?? ""} />
      <Alerts error={state.error} ok={state.ok} />

      <EditorLayout
        story={
          <>
            <Block>
              <Headline name="title_bn" defaultValue={i?.title_bn ?? ""} required placeholder="শিরোনাম লিখুন" />
              <div className="mt-4">
                <Standfirst
                  name="summary_bn"
                  rows={3}
                  defaultValue={i?.summary_bn ?? ""}
                  placeholder="সারসংক্ষেপ — এক-দুই বাক্যে কী ঘটেছে"
                />
              </div>
            </Block>

            <Block title="English" hint="ইংরেজি না দিলে সাইটের ইংরেজি সংস্করণে বাংলাটিই দেখাবে।">
              <div className="space-y-4">
                <Line label="Title" lang="en">
                  <input name="title_en" defaultValue={i?.title_en ?? ""} className={ruled} />
                </Line>
                <Line label="Summary" lang="en">
                  <Body name="summary_en" rows={3} defaultValue={i?.summary_en ?? ""} />
                </Line>
              </div>
            </Block>

            <Block title="সূত্র" hint="যাচাইয়ের ভিত্তি। প্রকাশিত ঘটনার সঙ্গে এগুলোই পাঠক দেখবেন।">
              <SourcesField initial={sources} />
            </Block>

            {kind === "incident" ? (
              <Block title="ঘটনার ধরন ও সংখ্যা" hint="সংখ্যা জানা না থাকলে ঘর ফাঁকা রাখুন; শূন্য মানে নিশ্চিতভাবে কেউ নয়।">
                <div className="grid gap-x-5 gap-y-2 sm:grid-cols-2">
                  {Object.entries(CATEGORIES).map(([key, [label]]) => (
                    <label key={key} className="flex items-start gap-2.5 text-[0.88rem]">
                      <input
                        type="checkbox"
                        name="categories"
                        value={key}
                        defaultChecked={i?.categories?.includes(key) ?? false}
                        className="mt-0.5"
                      />
                      {label}
                    </label>
                  ))}
                </div>
                <div className="mt-5 grid grid-cols-3 gap-4">
                  {(
                    [
                      ["fatalities", "নিহত"],
                      ["injured", "আহত"],
                      ["arrested", "আটক বা গ্রেপ্তার"],
                    ] as const
                  ).map(([name, label]) => (
                    <Filed key={name} label={label}>
                      <input type="number" min={0} name={name} defaultValue={i?.[name] ?? ""} className={boxed} />
                    </Filed>
                  ))}
                </div>
              </Block>
            ) : null}
          </>
        }
        filing={
          <>
            <div className="flex items-center justify-between gap-3">
              <Stamp status={i?.status ?? "draft"} />
              <span className="text-[0.78rem] text-navy-soft">
                {i ? "সম্পাদনা" : "নতুন"}
              </span>
            </div>

            <div className="space-y-4">
              <Filed label="অবস্থা">
                <select name="status" defaultValue={i?.status ?? "draft"} className={boxed}>
                  <option value="draft">খসড়া</option>
                  <option value="published">প্রকাশিত</option>
                </select>
              </Filed>

              <Filed label="ধরন">
                <select
                  name="kind"
                  value={kind}
                  onChange={(e) => setKind(e.target.value as "incident" | "harmony")}
                  className={boxed}
                >
                  <option value="incident">ঘটনা</option>
                  <option value="harmony">সম্প্রীতির গল্প</option>
                </select>
              </Filed>

              {/* A harmony story carries no verdict, so the picker is not shown for one. */}
              {kind === "incident" ? (
                <Filed label="যাচাইয়ের অবস্থা">
                  <select name="verification" defaultValue={i?.verification ?? "awaiting"} className={boxed}>
                    {VERIFICATION.map(([v, label]) => (
                      <option key={v} value={v}>
                        {label}
                      </option>
                    ))}
                  </select>
                </Filed>
              ) : null}
            </div>

            <div className="border-t border-rule pt-5">
              <Filed label="স্লাগ" hint="URL-এ যা দেখা যাবে। পরে বদলালে পুরোনো লিংক ভাঙবে।">
                <input name="slug" defaultValue={i?.slug ?? ""} required className={boxed} />
              </Filed>
            </div>

            <div className="space-y-4 border-t border-rule pt-5">
              <Filed label="জেলা" hint="জেলার চেয়ে নির্দিষ্ট কোনো অবস্থান কখনো সংরক্ষণ করা হয় না।">
                <select name="district_code" defaultValue={i?.district_code ?? ""} className={boxed}>
                  <option value="">— জেলা বাছুন —</option>
                  {districts.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.bn}
                    </option>
                  ))}
                </select>
              </Filed>

              <Filed label="মাস" hint="তারিখ নয়, কেবল মাস।">
                <input
                  type="month"
                  name="occurred_month"
                  defaultValue={(i?.occurred_on ?? "").slice(0, 7)}
                  required
                  className={boxed}
                />
              </Filed>
            </div>

            <div className="border-t border-rule pt-5">
              <Filed label="কভার ছবি">
                <ImageField name="cover_image" defaultValue={i?.cover_image} />
              </Filed>
            </div>

            <div className="space-y-3 border-t border-rule pt-5">
              <label className="flex items-start gap-2.5 text-[0.88rem]">
                <input type="checkbox" name="is_sample" defaultChecked={i?.is_sample ?? false} className="mt-0.5" />
                নমুনা কনটেন্ট (সাইটে “নমুনা” লেবেল দেখাবে)
              </label>
              <LeadField kind="incident" isLead={i?.is_lead ?? false} order={i?.lead_order ?? null} />
            </div>

            <div className="border-t border-rule pt-5">
              <PublishActions
                pending={pending}
                cancelHref={incidentSection(kind)}
                viewHref={i ? `/incidents/${i.slug}` : undefined}
                deleteLabel={i ? "মুছে ফেললে আর ফেরানো যাবে না।" : undefined}
                onDelete={
                  i ? (
                    <button
                      formAction={deleteIncident}
                      formNoValidate
                      onClick={(e) => {
                        if (!confirm("এই ঘটনাটি স্থায়ীভাবে মুছে যাবে। নিশ্চিত?")) e.preventDefault();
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
