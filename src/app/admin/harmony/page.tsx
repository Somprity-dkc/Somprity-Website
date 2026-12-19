import { requireEditor } from "@/lib/admin/session";
import { IncidentsScreen } from "@/components/admin/incidents-screen";

export const instant = false;

export default async function HarmonyList({ searchParams }: PageProps<"/admin/harmony">) {
  const profile = await requireEditor();
  const sp = await searchParams;
  return (
    <IncidentsScreen
      profile={profile}
      current="/admin/harmony"
      title="সম্প্রীতির গল্প"
      kind="harmony"
      newLabel="নতুন গল্প"
      emptyLabel="কোনো গল্প নেই।"
      status={typeof sp.status === "string" ? sp.status : ""}
      district={typeof sp.district === "string" ? sp.district : ""}
    />
  );
}
