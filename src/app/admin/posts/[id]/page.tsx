import { notFound } from "next/navigation";
import { requireEditor } from "@/lib/admin/session";
import { createClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/shell";
import { isPostType, POST_TITLE, postSection } from "@/lib/admin/sections";
import { PostForm } from "./post-form";
import type { PostRow } from "@/lib/supabase/types";

// The admin is per-request and behind a login: it is never prerendered.
export const instant = false;

export default async function PostEditor({ params, searchParams }: PageProps<"/admin/posts/[id]">) {
  const profile = await requireEditor();
  const { id } = await params;
  const sp = await searchParams;
  const isNew = id === "new";

  // Articles, opinion and video share this editor. A new one is opened from a
  // section, which names the type, so the editor never starts on the wrong one.
  const asked = typeof sp.type === "string" && isPostType(sp.type) ? sp.type : "article";

  let post: PostRow | null = null;
  if (!isNew) {
    const supabase = await createClient();
    const { data } = await supabase.from("posts").select("*").eq("id", id).single();
    if (!data) notFound();
    post = data as PostRow;
  }

  const type = post?.type ?? asked;
  const label = POST_TITLE[type] ?? "লেখা";

  return (
    <AdminShell
      profile={profile}
      current={postSection(type)}
      title={isNew ? `নতুন ${label}` : `${label} সম্পাদনা`}
    >
      <PostForm post={post} defaultType={asked} />
    </AdminShell>
  );
}
