import { requireEditor } from "@/lib/admin/session";
import { PostsScreen } from "@/components/admin/posts-screen";

export const instant = false;

export default async function OpinionList({ searchParams }: PageProps<"/admin/opinion">) {
  const profile = await requireEditor();
  const sp = await searchParams;
  return (
    <PostsScreen
      profile={profile}
      current="/admin/opinion"
      title="মতামত"
      types={["opinion"]}
      newType="opinion"
      newLabel="নতুন মতামত"
      emptyLabel="কোনো মতামত নেই।"
      status={typeof sp.status === "string" ? sp.status : ""}
    />
  );
}
