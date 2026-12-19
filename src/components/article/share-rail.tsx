"use client";

import { useState } from "react";
import { Check, Link2, MessageCircle, Share2 } from "lucide-react";

/** Sticky share column in the left margin; collapses to a row on small screens. */
export function ShareRail({ label, copy }: { label: string; copy: string }) {
  const [done, setDone] = useState(false);

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setDone(true);
      setTimeout(() => setDone(false), 2000);
    } catch {
      /* clipboard blocked: the reader can still copy from the address bar */
    }
  };

  const share = (to: "facebook" | "whatsapp") => {
    const u = encodeURIComponent(window.location.href);
    const url = to === "facebook" ? `https://www.facebook.com/sharer/sharer.php?u=${u}` : `https://wa.me/?text=${u}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const cls = "grid size-9 place-items-center border border-rule text-navy-soft transition-colors hover:border-navy hover:text-navy";

  return (
    <div
      className="col-span-4 flex gap-2 sm:col-span-12 lg:col-span-2 lg:col-start-1 lg:sticky lg:top-24 lg:flex-col lg:self-start"
      role="group"
      aria-label={label}
    >
      <button type="button" className={cls} onClick={() => share("facebook")} aria-label="Facebook">
        <Share2 size={16} aria-hidden />
      </button>
      <button type="button" className={cls} onClick={() => share("whatsapp")} aria-label="WhatsApp">
        <MessageCircle size={16} aria-hidden />
      </button>
      <button type="button" className={cls} onClick={onCopy} aria-label={copy}>
        {done ? <Check size={16} className="text-teal" aria-hidden /> : <Link2 size={16} aria-hidden />}
      </button>
    </div>
  );
}
