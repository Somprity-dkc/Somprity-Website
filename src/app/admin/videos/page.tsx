import { requireEditor } from "@/lib/admin/session";
import { PostsScreen } from "@/components/admin/posts-screen";

export const instant = false;

export default async function VideosList({ searchParams }: PageProps<"/admin/videos">) {
  const profile = await requireEditor();
  const sp = await searchParams;
  return (
    <PostsScreen
      profile={profile}
      current="/admin/videos"
      title="ভিডিও"
      types={["video"]}
      newType="video"
      newLabel="নতুন ভিডিও"
      emptyLabel="কোনো ভিডিও নেই।"
      status={typeof sp.status === "string" ? sp.status : ""}
    />
  );
}
