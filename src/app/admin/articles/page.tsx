import { requireEditor } from "@/lib/admin/session";
import { PostsScreen } from "@/components/admin/posts-screen";

export const instant = false;

export default async function ArticlesList({ searchParams }: PageProps<"/admin/articles">) {
  const profile = await requireEditor();
  const sp = await searchParams;
  return (
    <PostsScreen
      profile={profile}
      current="/admin/articles"
      title="আর্টিকেল"
      // প্রবন্ধ, নির্দেশিকা and ব্লগ all publish to /articles, so they share a list.
      types={["article", "guide", "blog"]}
      showType
      newType="article"
      newLabel="নতুন আর্টিকেল"
      emptyLabel="কোনো আর্টিকেল নেই।"
      status={typeof sp.status === "string" ? sp.status : ""}
    />
  );
}
