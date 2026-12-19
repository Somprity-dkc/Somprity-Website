// Shared rules for the media bucket. The bucket itself enforces the size and
// mime limits (supabase/migrations/…_storage.sql); these mirror them so the
// editor gets a sentence instead of a 400.

export const MEDIA_BUCKET = "media";
export const MEDIA_PREFIX = "uploads";
export const MAX_BYTES = 5 * 1024 * 1024;
export const ACCEPT = "image/jpeg,image/png,image/webp,image/avif,image/svg+xml";

const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "image/avif", "image/svg+xml"]);

export function rejectReason(file: File): string | null {
  if (!ALLOWED.has(file.type)) return "শুধু ছবি আপলোড করা যাবে (JPG, PNG, WebP, AVIF, SVG)।";
  if (file.size > MAX_BYTES) return "ফাইলটি ৫ মেগাবাইটের বেশি।";
  return null;
}

/** A readable, collision-proof object name: 2026-12-19-1430-cover-photo.webp */
export function objectName(file: File) {
  const dot = file.name.lastIndexOf(".");
  const ext = (dot > 0 ? file.name.slice(dot + 1) : "bin").toLowerCase();
  const stem = (dot > 0 ? file.name.slice(0, dot) : file.name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40) || "image";
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  const stamp = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
  return `${MEDIA_PREFIX}/${stamp}-${stem}.${ext}`;
}

export const kb = (bytes: number) =>
  bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`;
