// Front-page lead slot, driven from the story's own editor.
//
// Slots 1-3 are shared by incidents and posts, so the cascade cannot live in
// either table's save action. promote_to_lead / demote_from_lead in
// supabase/migrations/20261219110000_lead_slots.sql hold the whole rule and
// take a lock while they run; this is only the thin call.

import type { SupabaseClient } from "@supabase/supabase-js";

export type LeadKind = "incident" | "post" | "fact_check";

/** What the editor form posts back, and what the row currently holds. */
export type LeadState = { is_lead: boolean; lead_order: number | null };

/**
 * Brings the row's lead slot in line with the checkbox.
 *
 * Checked and already in the rotation: left alone, so re-saving a story does
 * not shuffle the other two. Checked and not pinned: promoted to slot 1.
 * Unchecked: dropped, and the slots behind it close up.
 *
 * Returns an error message, or null when there was nothing to do.
 */
export async function applyLead(
  supabase: SupabaseClient,
  kind: LeadKind,
  id: string,
  wanted: boolean,
  current: LeadState | null,
): Promise<string | null> {
  const pinned = current?.lead_order != null;
  if (wanted === pinned) return null;

  const fn = wanted ? "promote_to_lead" : "demote_from_lead";
  const { error } = await supabase.rpc(fn, { p_kind: kind, p_id: id });
  return error ? error.message : null;
}
