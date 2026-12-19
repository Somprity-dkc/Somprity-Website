import { requireEditor } from "@/lib/admin/session";
import { AdminShell } from "@/components/admin/shell";
import { MediaManager } from "./media-manager";

// The admin is per-request and behind a login: it is never prerendered.
export const instant = false;

export default async function MediaPage() {
  const profile = await requireEditor();
  return (
    <AdminShell profile={profile} current="/admin/media" title="মিডিয়া">
      <MediaManager />
    </AdminShell>
  );
}
