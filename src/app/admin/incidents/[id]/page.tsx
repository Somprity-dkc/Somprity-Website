import { notFound } from "next/navigation";
import { requireEditor } from "@/lib/admin/session";
import { createClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/shell";
import { incidentSection } from "@/lib/admin/sections";
import { IncidentForm } from "./incident-form";
import type { IncidentWithSources } from "@/lib/supabase/types";

// The admin is per-request and behind a login: it is never prerendered.
export const instant = false;

export default async function IncidentEditor({ params, searchParams }: PageProps<"/admin/incidents/[id]">) {
  const profile = await requireEditor();
  const { id } = await params;
  const sp = await searchParams;
  const isNew = id === "new";
  // Incidents and harmony stories share this editor; the section you came from
  // says which one you are starting.
  const asked = sp.kind === "harmony" ? "harmony" : "incident";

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

  const kind = incident?.kind ?? asked;
  const label = kind === "harmony" ? "সম্প্রীতির গল্প" : "ঘটনা";

  return (
    <AdminShell profile={profile} current={incidentSection(kind)} title={isNew ? `নতুন ${label}` : `${label} সম্পাদনা`}>
      <IncidentForm incident={incident} defaultKind={asked} />
    </AdminShell>
  );
}
