"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { requireEditor } from "@/lib/admin/session";
import { TAGS } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";

/**
 * Lift a story that is already second or third in line into slot 1, without
 * saving the rest of the form. Separate from the save action on purpose: an
 * editor re-saving a typo fix on the number-two story must not silently push
 * it onto the front page.
 */
export async function promoteLead(form: FormData) {
  await requireEditor();
  const kind = String(form.get("lead_kind") ?? "");
  const id = String(form.get("id") ?? "");
  if (!id || !["incident", "post", "fact_check"].includes(kind)) return;

  const supabase = await createClient();
  await supabase.rpc("promote_to_lead", { p_kind: kind, p_id: id });

  revalidateTag(TAGS.incidents, "max");
  revalidateTag(TAGS.posts, "max");
  revalidateTag(TAGS.factChecks, "max");
  revalidatePath("/", "layout");
  for (const path of [
    "/admin/front",
    "/admin/incidents",
    "/admin/harmony",
    "/admin/fact-checks",
    "/admin/articles",
    "/admin/opinion",
    "/admin/videos",
  ]) {
    revalidatePath(path);
  }
}
