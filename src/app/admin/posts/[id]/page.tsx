import { notFound } from "next/navigation";
import { requireEditor } from "@/lib/admin/session";
import { createClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/shell";
import { PostForm } from "./post-form";
import type { PostRow } from "@/lib/supabase/types";

// The admin is per-request and behind a login: it is never prerendered.
export const instant = false;

export default async function PostEditor({ params }: PageProps<"/admin/posts/[id]">) {
  const profile = await requireEditor();
  const { id } = await params;
  const isNew = id === "new";

  let post: PostRow | null = null;
  if (!isNew) {
    const supabase = await createClient();
    const { data } = await supabase.from("posts").select("*").eq("id", id).single();
    if (!data) notFound();
    post = data as PostRow;
  }

  return (
    <AdminShell profile={profile} current="/admin/posts" title={isNew ? "নতুন লেখা" : "লেখা সম্পাদনা"}>
      <PostForm post={post} />
    </AdminShell>
  );
}
