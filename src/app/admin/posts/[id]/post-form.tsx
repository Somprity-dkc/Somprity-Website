"use client";

import { useActionState, useState } from "react";
import { savePost, deletePost, type SaveState } from "../actions";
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
import { blocksToText } from "@/lib/admin/blocks";
import { postSection } from "@/lib/admin/sections";
import type { PostRow } from "@/lib/supabase/types";

const TYPES: [string, string][] = [
  ["article", "প্রবন্ধ"],
  ["guide", "নির্দেশিকা"],
  ["blog", "ব্লগ"],
  ["opinion", "মতামত"],
  ["video", "ভিডিও"],
];

const PLATFORMS: [string, string][] = [
  ["", "— নেই —"],
  ["facebook", "Facebook"],
  ["youtube", "YouTube"],
  ["tiktok", "TikTok"],
  ["whatsapp", "WhatsApp"],
];

const PUBLIC_PATH: Record<string, string> = {
  article: "/articles",
  guide: "/articles",
  blog: "/articles",
  opinion: "/opinion",
  video: "/videos",
};

export function PostForm({ post, defaultType = "article" }: { post: PostRow | null; defaultType?: PostRow["type"] }) {
  const [state, action, pending] = useActionState<SaveState, FormData>(savePost, {});
  const [type, setType] = useState(post?.type ?? defaultType);
  const p = post;

  return (
    <form action={action}>
      <input type="hidden" name="id" value={p?.id ?? ""} />
      <Alerts error={state.error} ok={state.ok} />

      <EditorLayout
        story={
          <>
            <Block>
              <Headline name="title_bn" defaultValue={p?.title_bn ?? ""} required placeholder="শিরোনাম লিখুন" />
              <div className="mt-4">
                <Standfirst
                  name="excerpt_bn"
                  rows={2}
                  defaultValue={p?.excerpt_bn ?? ""}
                  placeholder="সারসংক্ষেপ — তালিকায় ও শেয়ারে যা দেখা যাবে"
                />
              </div>
            </Block>

            {type === "video" ? (
              <Block title="ভিডিও">
                <div className="space-y-4">
                  <Line label="ভিডিওর লিংক">
                    <input name="video_url" defaultValue={p?.video_url ?? ""} inputMode="url" className={ruled} />
                  </Line>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Line label="প্ল্যাটফর্ম">
                      <select name="video_platform" defaultValue={p?.video_platform ?? ""} className={ruled}>
                        {PLATFORMS.map(([v, label]) => (
                          <option key={v} value={v}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </Line>
                    <Line label="দৈর্ঘ্য (সেকেন্ড)">
                      <input
                        name="video_seconds"
                        type="number"
                        min={1}
                        defaultValue={p?.video_seconds ?? ""}
                        className={ruled}
                      />
                    </Line>
                  </div>
                </div>
              </Block>
            ) : null}

            <Block title="মূল লেখা">
              <p className="-mt-1 mb-3 text-[0.8rem] leading-relaxed text-navy-soft">
                প্রতিটি অনুচ্ছেদ আলাদা লাইনে। <code>## </code> দিয়ে উপশিরোনাম, <code>&gt; </code> দিয়ে উদ্ধৃতি,{" "}
                <code>- </code> দিয়ে তালিকা।
              </p>
              <Body name="body_bn" rows={14} defaultValue={blocksToText(p?.body_bn)} />
            </Block>

            <Block title="English" hint="ইংরেজি না দিলে সাইটের ইংরেজি সংস্করণে বাংলাটিই দেখাবে।">
              <div className="space-y-4">
                <Line label="Title" lang="en">
                  <input name="title_en" defaultValue={p?.title_en ?? ""} className={ruled} />
                </Line>
                <Line label="Excerpt" lang="en">
                  <Body name="excerpt_en" rows={2} defaultValue={p?.excerpt_en ?? ""} />
                </Line>
                <Line label="Body" lang="en">
                  <Body name="body_en" rows={12} defaultValue={blocksToText(p?.body_en)} />
                </Line>
              </div>
            </Block>
          </>
        }
        filing={
          <>
            <div className="flex items-center justify-between gap-3">
              <Stamp status={p?.status ?? "draft"} />
              <span className="text-[0.78rem] text-navy-soft">{p ? "সম্পাদনা" : "নতুন"}</span>
            </div>

            <div className="space-y-4">
              <Filed label="অবস্থা">
                <select name="status" defaultValue={p?.status ?? "draft"} className={boxed}>
                  <option value="draft">খসড়া</option>
                  <option value="published">প্রকাশিত</option>
                </select>
              </Filed>

              <Filed label="ধরন" hint="ভিডিও বাছলে ভিডিওর ঘরগুলো লেখার পাশে যোগ হবে।">
                <select
                  name="type"
                  value={type}
                  onChange={(e) => setType(e.target.value as PostRow["type"])}
                  className={boxed}
                >
                  {TYPES.map(([v, label]) => (
                    <option key={v} value={v}>
                      {label}
                    </option>
                  ))}
                </select>
              </Filed>
            </div>

            <div className="space-y-4 border-t border-rule pt-5">
              <Filed label="স্লাগ" hint="URL-এ যা দেখা যাবে। পরে বদলালে পুরোনো লিংক ভাঙবে।">
                <input name="slug" defaultValue={p?.slug ?? ""} required className={boxed} />
              </Filed>

              <Filed label="ট্যাগ" hint="কমা দিয়ে আলাদা করুন।">
                <input name="tags" defaultValue={(p?.tags ?? []).join(", ")} className={boxed} />
              </Filed>

              <Filed label="পড়ার সময় (মিনিট)">
                <input name="read_minutes" type="number" min={1} defaultValue={p?.read_minutes ?? ""} className={boxed} />
              </Filed>
            </div>

            <div className="space-y-4 border-t border-rule pt-5">
              <Filed label="লেখকের নাম">
                <input name="author_name" defaultValue={p?.author_name ?? ""} className={boxed} />
              </Filed>
              <Filed label="পরিচয় (বাংলা)">
                <input name="author_role_bn" defaultValue={p?.author_role_bn ?? ""} className={boxed} />
              </Filed>
              <Filed label="Role (English)">
                <input name="author_role_en" defaultValue={p?.author_role_en ?? ""} className={boxed} />
              </Filed>
            </div>

            <div className="border-t border-rule pt-5">
              <Filed label="কভার ছবি">
                <ImageField name="cover_image" defaultValue={p?.cover_image} />
              </Filed>
            </div>

            <div className="border-t border-rule pt-5">
              <LeadField kind="post" isLead={p?.is_lead ?? false} order={p?.lead_order ?? null} />
            </div>

            <div className="border-t border-rule pt-5">
              <PublishActions
                pending={pending}
                cancelHref={postSection(type)}
                viewHref={p ? `${PUBLIC_PATH[p.type] ?? "/articles"}/${p.slug}` : undefined}
                deleteLabel={p ? "মুছে ফেললে আর ফেরানো যাবে না।" : undefined}
                onDelete={
                  p ? (
                    <button
                      formAction={deletePost}
                      formNoValidate
                      onClick={(e) => {
                        if (!confirm("এই লেখাটি স্থায়ীভাবে মুছে যাবে। নিশ্চিত?")) e.preventDefault();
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
