import { requireEditor } from "@/lib/admin/session";
import { IncidentsScreen } from "@/components/admin/incidents-screen";

// The admin is per-request and behind a login: it is never prerendered.
export const instant = false;

export default async function IncidentsList({ searchParams }: PageProps<"/admin/incidents">) {
  const profile = await requireEditor();
  const sp = await searchParams;
  return (
    <IncidentsScreen
      profile={profile}
      current="/admin/incidents"
      title="ইনসিডেন্ট ওয়াচ"
      kind="incident"
      newLabel="নতুন ঘটনা"
      emptyLabel="কোনো ঘটনা নেই।"
      status={typeof sp.status === "string" ? sp.status : ""}
      district={typeof sp.district === "string" ? sp.district : ""}
    />
  );
}
