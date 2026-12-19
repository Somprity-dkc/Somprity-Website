"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { savePost, deletePost, type SaveState } from "../actions";
import { Card, Field, input } from "@/components/admin/ui";
import { ImageField } from "@/components/admin/image-field";
import { LeadField } from "@/components/admin/lead-field";
import { blocksToText } from "@/lib/admin/blocks";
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

export function PostForm({ post }: { post: PostRow | null }) {
  const [state, action, pending] = useActionState<SaveState, FormData>(savePost, {});
  const [type, setType] = useState(post?.type ?? "article");
  const p = post;

  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="id" value={p?.id ?? ""} />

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
          <Field label="স্লাগ">
            <input name="slug" defaultValue={p?.slug ?? ""} required className={input} />
          </Field>

          <Field label="ধরন">
            <select name="type" value={type} onChange={(e) => setType(e.target.value as PostRow["type"])} className={input}>
              {TYPES.map(([v, label]) => (
                <option key={v} value={v}>
                  {label}
                </option>
              ))}
            </select>
          </Field>

          <Field label="শিরোনাম (বাংলা)" wide>
            <input name="title_bn" defaultValue={p?.title_bn ?? ""} required className={input} />
          </Field>

          <Field label="Title (English)" wide>
            <input name="title_en" defaultValue={p?.title_en ?? ""} className={input} />
          </Field>

          <Field label="সারসংক্ষেপ (বাংলা)" wide>
            <textarea name="excerpt_bn" rows={2} defaultValue={p?.excerpt_bn ?? ""} className={input} />
          </Field>

          <Field label="Excerpt (English)" wide>
            <textarea name="excerpt_en" rows={2} defaultValue={p?.excerpt_en ?? ""} className={input} />
          </Field>

          <Field label="কভার ছবি">
            <ImageField name="cover_image" defaultValue={p?.cover_image} />
          </Field>

          <Field label="পড়ার সময় (মিনিট)">
            <input name="read_minutes" type="number" min={1} defaultValue={p?.read_minutes ?? ""} className={input} />
          </Field>
        </div>
      </Card>

      {type === "video" ? (
        <Card title="ভিডিও">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="ভিডিওর লিংক" wide>
              <input name="video_url" defaultValue={p?.video_url ?? ""} inputMode="url" className={input} />
            </Field>
            <Field label="প্ল্যাটফর্ম">
              <select name="video_platform" defaultValue={p?.video_platform ?? ""} className={input}>
                {PLATFORMS.map(([v, label]) => (
                  <option key={v} value={v}>
                    {label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="দৈর্ঘ্য (সেকেন্ড)">
              <input name="video_seconds" type="number" min={1} defaultValue={p?.video_seconds ?? ""} className={input} />
            </Field>
          </div>
        </Card>
      ) : null}

      <Card title="লেখক">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="নাম">
            <input name="author_name" defaultValue={p?.author_name ?? ""} className={input} />
          </Field>
          <Field label="পরিচয় (বাংলা)">
            <input name="author_role_bn" defaultValue={p?.author_role_bn ?? ""} className={input} />
          </Field>
          <Field label="Role (English)">
            <input name="author_role_en" defaultValue={p?.author_role_en ?? ""} className={input} />
          </Field>
        </div>
      </Card>

      <Card title="মূল লেখা">
        <p className="mb-3 text-[0.82rem] leading-relaxed text-navy-soft">
          প্রতিটি অনুচ্ছেদ আলাদা লাইনে। <code>## </code> দিয়ে উপশিরোনাম, <code>&gt; </code> দিয়ে উদ্ধৃতি,{" "}
          <code>- </code> দিয়ে তালিকা।
        </p>
        <div className="grid gap-4 lg:grid-cols-2">
          <Field label="বাংলা">
            <textarea
              name="body_bn"
              rows={16}
              defaultValue={blocksToText(p?.body_bn)}
              className={`${input} font-mono text-[0.88rem] leading-relaxed`}
            />
          </Field>
          <Field label="English">
            <textarea
              name="body_en"
              rows={16}
              defaultValue={blocksToText(p?.body_en)}
              className={`${input} font-mono text-[0.88rem] leading-relaxed`}
            />
          </Field>
        </div>
      </Card>

      <Card title="প্রকাশ">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="অবস্থা">
            <select name="status" defaultValue={p?.status ?? "draft"} className={input}>
              <option value="draft">খসড়া</option>
              <option value="published">প্রকাশিত</option>
            </select>
          </Field>
          <Field label="ট্যাগ" hint="কমা দিয়ে আলাদা করুন।">
            <input name="tags" defaultValue={(p?.tags ?? []).join(", ")} className={input} />
          </Field>
          <LeadField kind="post" isLead={p?.is_lead ?? false} order={p?.lead_order ?? null} />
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

        <Link href="/admin/posts" className="px-2 text-[0.92rem] text-navy-soft no-underline hover:text-navy">
          বাতিল
        </Link>

        {p ? (
          <>
            <Link
              href={`${PUBLIC_PATH[p.type] ?? "/articles"}/${p.slug}`}
              target="_blank"
              className="px-2 text-[0.92rem] text-teal-deep no-underline hover:text-orange-ink"
            >
              সাইটে দেখুন ↗
            </Link>
            <button
              formAction={deletePost}
              formNoValidate
              onClick={(e) => {
                if (!confirm("এই লেখাটি স্থায়ীভাবে মুছে যাবে। নিশ্চিত?")) e.preventDefault();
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
