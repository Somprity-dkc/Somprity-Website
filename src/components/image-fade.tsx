"use client";

import { useEffect } from "react";

/**
 * Fades each photograph in as it decodes, instead of letting it snap into
 * place the instant the bytes land.
 *
 * Only images that have *not* finished loading are touched. One already
 * painted is left exactly as it is — hiding it to fade it back in is the
 * flicker this is meant to remove. So nothing is ever hidden that the reader
 * can already see, and if this component never runs, every picture behaves
 * as it always did.
 *
 * The observer covers pictures that arrive later: client-side navigation,
 * and anything rendered after hydration.
 */
export function ImageFade() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const prepare = (img: HTMLImageElement) => {
      if (img.dataset.fade) return;
      // Already decoded: it is on screen, leave it be.
      if (img.complete && img.naturalWidth > 0) return;

      img.dataset.fade = "pending";
      // An image that fails still gets marked, so its alt text is not left
      // sitting at zero opacity.
      const reveal = () => {
        img.dataset.fade = "in";
      };
      img.addEventListener("load", reveal, { once: true });
      img.addEventListener("error", reveal, { once: true });
    };

    document.querySelectorAll("img").forEach(prepare);

    const observer = new MutationObserver((records) => {
      for (const record of records) {
        record.addedNodes.forEach((node) => {
          if (node instanceof HTMLImageElement) prepare(node);
          else if (node instanceof HTMLElement) node.querySelectorAll("img").forEach(prepare);
        });
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });

    return () => observer.disconnect();
  }, []);

  return null;
}
