import { notFound } from "next/navigation";
import { requireEditor } from "@/lib/admin/session";
import { createClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/shell";
import { IncidentForm } from "./incident-form";
import type { IncidentWithSources } from "@/lib/supabase/types";

// The admin is per-request and behind a login: it is never prerendered.
export const instant = false;

export default async function IncidentEditor({ params }: PageProps<"/admin/incidents/[id]">) {
  const profile = await requireEditor();
  const { id } = await params;
  const isNew = id === "new";

  let incident: IncidentWithSources | null = null;
  if (!isNew) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("incidents")
      .select("*, incident_sources(*)")
      .eq("id", id)
      .single();
    if (!data) notFound();
    incident = data as IncidentWithSources;
  }

  return (
    <AdminShell
      profile={profile}
      current="/admin/incidents"
      title={isNew ? "নতুন ঘটনা" : "ঘটনা সম্পাদনা"}
    >
      <IncidentForm incident={incident} />
    </AdminShell>
  );
}
