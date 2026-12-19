"use client";

import Image from "next/image";
import { useState } from "react";
import { X } from "lucide-react";
import { MediaGrid, UploadZone, useMedia } from "./media-library";
import { input } from "./ui";

/**
 * Cover image picker. Posts the plain path or URL in a hidden input, so the
 * server actions keep taking a string and need no special case. Typing a
 * /art/… path by hand still works — the library is a convenience, not a gate.
 */
export function ImageField({ name, defaultValue = "" }: { name: string; defaultValue?: string | null }) {
  const [value, setValue] = useState(defaultValue ?? "");
  const [open, setOpen] = useState(false);

  return (
    <div>
      <div className="flex gap-3">
        <input
          name={name}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="/art/… অথবা মিডিয়া লাইব্রেরি থেকে বাছুন"
          className={input}
        />
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="shrink-0 border border-navy px-3 text-[0.88rem] font-medium"
        >
          বাছুন
        </button>
      </div>

      {value ? (
        <span className="relative mt-2 block aspect-[16/9] w-40 overflow-hidden bg-sheet-2">
          <Image src={value} alt="" fill sizes="160px" className="object-cover" unoptimized />
        </span>
      ) : null}

      {open ? <PickerDialog onClose={() => setOpen(false)} onPick={setValue} /> : null}
    </div>
  );
}

function PickerDialog({ onClose, onPick }: { onClose: () => void; onPick: (url: string) => void }) {
  const { items, loading, error, upload } = useMedia();

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="মিডিয়া লাইব্রেরি"
      className="fixed inset-0 z-50 grid place-items-center bg-navy/50 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[85vh] w-full max-w-[56rem] overflow-y-auto bg-paper p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-[1.1rem] font-semibold">মিডিয়া লাইব্রেরি</h2>
          <button type="button" onClick={onClose} aria-label="বন্ধ করুন" className="p-1 text-navy-soft hover:text-navy">
            <X size={18} />
          </button>
        </div>

        <UploadZone onFiles={upload} />

        {error ? (
          <p role="alert" className="mt-3 border-l-2 border-overprint bg-sheet p-3 text-[0.9rem] text-overprint">
            {error}
          </p>
        ) : null}

        <div className="mt-4">
          {loading ? (
            <p className="text-[0.95rem] text-navy-soft">লোড হচ্ছে…</p>
          ) : items.length === 0 ? (
            <p className="py-6 text-center text-[0.95rem] text-navy-soft">এখনো কোনো ছবি নেই।</p>
          ) : (
            <MediaGrid
              items={items}
              onPick={(i) => {
                onPick(i.url);
                onClose();
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
