"use client";

import { MediaGrid, UploadZone, useMedia } from "@/components/admin/media-library";

export function MediaManager() {
  const { items, loading, error, upload, remove } = useMedia();

  return (
    <div className="space-y-5">
      <UploadZone onFiles={upload} />

      {error ? (
        <p role="alert" className="border-l-2 border-overprint bg-sheet p-3 text-[0.9rem] text-overprint">
          {error}
        </p>
      ) : null}

      {loading ? (
        <p className="text-[0.95rem] text-navy-soft">লোড হচ্ছে…</p>
      ) : items.length === 0 ? (
        <p className="bg-sheet p-8 text-center text-[0.95rem] text-navy-soft shadow-[0_0_0_1px_var(--color-rule)]">
          এখনো কোনো ছবি নেই।
        </p>
      ) : (
        <>
          <p className="text-[0.85rem] text-navy-soft">
            {new Intl.NumberFormat("bn-BD").format(items.length)}টি ছবি
          </p>
          <MediaGrid items={items} onDelete={(i) => remove(i.path)} />
        </>
      )}
    </div>
  );
}
