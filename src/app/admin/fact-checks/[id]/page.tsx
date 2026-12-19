import { notFound } from "next/navigation";
import { requireEditor } from "@/lib/admin/session";
import { createClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/shell";
import { FactCheckForm } from "./fact-check-form";
import type { FactCheckWithSources } from "@/lib/supabase/types";

// The admin is per-request and behind a login: it is never prerendered.
export const instant = false;

export default async function FactCheckEditor({ params }: PageProps<"/admin/fact-checks/[id]">) {
  const profile = await requireEditor();
  const { id } = await params;
  const isNew = id === "new";

  let factCheck: FactCheckWithSources | null = null;
  if (!isNew) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("fact_checks")
      .select("*, fact_check_sources(*)")
      .eq("id", id)
      .single();
    if (!data) notFound();
    factCheck = data as FactCheckWithSources;
  }

  return (
    <AdminShell
      profile={profile}
      current="/admin/fact-checks"
      title={isNew ? "নতুন ফ্যাক্ট-চেক" : "ফ্যাক্ট-চেক সম্পাদনা"}
    >
      <FactCheckForm factCheck={factCheck} />
    </AdminShell>
  );
}
