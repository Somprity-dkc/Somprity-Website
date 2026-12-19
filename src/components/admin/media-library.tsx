"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Copy, Trash2, Upload } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { ACCEPT, MEDIA_BUCKET, MEDIA_PREFIX, kb, objectName, rejectReason } from "@/lib/admin/media";

export type MediaItem = { name: string; path: string; url: string; size: number; createdAt: string };

/**
 * Uploads run in the browser as the signed-in editor, so the bucket's
 * is_editor() policy applies. Nothing goes through a server action: the file
 * never needs to pass through the Next server at all.
 */
export function useMedia() {
  const supabase = useRef(createClient()).current;
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const publicUrl = useCallback(
    (path: string) => supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl,
    [supabase],
  );

  const fetchItems = useCallback(async () => {
    const { data, error } = await supabase.storage
      .from(MEDIA_BUCKET)
      .list(MEDIA_PREFIX, { limit: 200, sortBy: { column: "created_at", order: "desc" } });
    if (error) return { error: error.message, items: [] as MediaItem[] };
    const items = (data ?? [])
      .filter((f) => f.id)
      .map((f) => ({
        name: f.name,
        path: `${MEDIA_PREFIX}/${f.name}`,
        url: publicUrl(`${MEDIA_PREFIX}/${f.name}`),
        size: (f.metadata?.size as number) ?? 0,
        createdAt: f.created_at ?? "",
      }));
    return { error: null, items };
  }, [supabase, publicUrl]);

  const refresh = useCallback(async () => {
    const { error, items } = await fetchItems();
    setError(error);
    setItems(items);
    setLoading(false);
  }, [fetchItems]);

  // The first listing runs after mount; state is only touched past the await,
  // so this never sets state synchronously inside the effect.
  useEffect(() => {
    let alive = true;
    void (async () => {
      const { error, items } = await fetchItems();
      if (!alive) return;
      setError(error);
      setItems(items);
      setLoading(false);
    })();
    return () => {
      alive = false;
    };
  }, [fetchItems]);

  const upload = useCallback(
    async (files: FileList | File[]) => {
      setError(null);
      for (const file of Array.from(files)) {
        const reason = rejectReason(file);
        if (reason) {
          setError(`${file.name}: ${reason}`);
          continue;
        }
        const { error } = await supabase.storage
          .from(MEDIA_BUCKET)
          .upload(objectName(file), file, { contentType: file.type, upsert: false });
        if (error) setError(`${file.name}: ${error.message}`);
      }
      await refresh();
    },
    [supabase, refresh],
  );

  const remove = useCallback(
    async (path: string) => {
      const { error } = await supabase.storage.from(MEDIA_BUCKET).remove([path]);
      if (error) setError(error.message);
      await refresh();
    },
    [supabase, refresh],
  );

  return { items, loading, error, upload, remove, refresh };
}

export function UploadZone({
  onFiles,
  busy,
}: {
  onFiles: (files: FileList | File[]) => void | Promise<void>;
  busy?: boolean;
}) {
  const [over, setOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        if (e.dataTransfer.files.length) void onFiles(e.dataTransfer.files);
      }}
      className={`grid place-items-center border-2 border-dashed px-5 py-8 text-center transition-colors ${
        over ? "border-teal bg-teal-wash/40" : "border-rule bg-sheet"
      }`}
    >
      <Upload size={22} className="text-navy-soft" aria-hidden />
      <p className="mt-2 text-[0.95rem]">ছবি এখানে টেনে আনুন</p>
      <p className="mt-1 text-[0.82rem] text-navy-soft">সর্বোচ্চ ৫ এমবি · JPG, PNG, WebP, AVIF, SVG</p>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={busy}
        className="mt-3 border border-navy px-4 py-1.5 text-[0.9rem] font-medium disabled:opacity-60"
      >
        {busy ? "আপলোড হচ্ছে…" : "ফাইল বাছুন"}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        multiple
        hidden
        onChange={(e) => {
          if (e.target.files?.length) void onFiles(e.target.files);
          e.target.value = "";
        }}
      />
    </div>
  );
}

export function MediaGrid({
  items,
  onPick,
  onDelete,
}: {
  items: MediaItem[];
  onPick?: (item: MediaItem) => void;
  onDelete?: (item: MediaItem) => void;
}) {
  const [copied, setCopied] = useState<string | null>(null);

  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {items.map((item) => (
        <li key={item.path} className="bg-sheet shadow-[0_0_0_1px_var(--color-rule)]">
          <button
            type="button"
            onClick={() => onPick?.(item)}
            disabled={!onPick}
            className="relative block aspect-[4/3] w-full overflow-hidden bg-sheet-2 disabled:cursor-default"
          >
            <Image src={item.url} alt="" fill sizes="240px" className="object-cover" unoptimized />
          </button>

          <div className="p-2.5">
            <p className="truncate text-[0.82rem]" title={item.name}>
              {item.name}
            </p>
            <p className="mt-0.5 text-[0.75rem] text-navy-soft">{kb(item.size)}</p>

            <div className="mt-2 flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  void navigator.clipboard.writeText(item.url);
                  setCopied(item.path);
                  setTimeout(() => setCopied((c) => (c === item.path ? null : c)), 1500);
                }}
                className="inline-flex items-center gap-1.5 text-[0.8rem] text-teal-deep hover:underline"
              >
                {copied === item.path ? <Check size={13} /> : <Copy size={13} />}
                {copied === item.path ? "কপি হয়েছে" : "লিংক কপি"}
              </button>

              {onDelete ? (
                <button
                  type="button"
                  onClick={() => {
                    if (confirm(`“${item.name}” স্থায়ীভাবে মুছে যাবে। নিশ্চিত?`)) onDelete(item);
                  }}
                  aria-label="ছবিটি মুছুন"
                  className="ml-auto text-navy-soft hover:text-overprint"
                >
                  <Trash2 size={14} />
                </button>
              ) : null}
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
