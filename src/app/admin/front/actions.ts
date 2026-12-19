"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { requireEditor } from "@/lib/admin/session";
import { TAGS } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";

export type ArrangeState = { error?: string; ok?: boolean };

const KINDS = ["incident", "post", "fact_check"] as const;
type Kind = (typeof KINDS)[number];
const isKind = (v: string): v is Kind => (KINDS as readonly string[]).includes(v);

/**
 * Write the whole front page at once. The form posts one `slot` field per row
 * in the order they were dragged into, so the browser's own field ordering is
 * the arrangement — no index juggling, and a dropped request leaves the old
 * page intact rather than half-applied.
 */
export async function arrangeFront(_prev: ArrangeState, form: FormData): Promise<ArrangeState> {
  await requireEditor();

  const items: { kind: Kind; id: string }[] = [];
  for (const raw of form.getAll("slot").map(String)) {
    const [kind, id] = raw.split(":");
    if (!kind || !id || !isKind(kind)) return { error: "অজানা কনটেন্ট।" };
    if (items.some((i) => i.id === id)) return { error: "একই লেখা দুইবার বসানো যাবে না।" };
    items.push({ kind, id });
  }
  if (items.length > 4) return { error: "প্রথম পাতায় সর্বোচ্চ চারটি।" };

  const supabase = await createClient();
  const { error } = await supabase.rpc("arrange_lead", { p_items: items });
  if (error) return { error: error.message };

  revalidateTag(TAGS.incidents, "max");
  revalidateTag(TAGS.posts, "max");
  revalidateTag(TAGS.factChecks, "max");
  revalidatePath("/", "layout");
  revalidatePath("/admin/front");
  return { ok: true };
}
