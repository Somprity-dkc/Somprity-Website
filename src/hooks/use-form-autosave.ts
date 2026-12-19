"use client";

// Keeps an unsaved editor form in localStorage, so a closed tab, a refresh, a
// crash or a failed save never costs an editor their Bangla write-up.
//
// The CTG Post admin does this by watching one controlled `form` state object.
// Our editors are uncontrolled — plain defaultValue inputs posting to a server
// action — so this reads the <form> element itself instead. That keeps the
// three editors as they are: no rewrite into controlled state, and any field
// added later is covered the moment it has a name.
//
// Controlled children (the sources and perspectives repeaters, the image
// picker) ignore a DOM write, so restoring them is the form's job: it reads
// the values out of the draft and remounts those components. See
// applyFormEntries' `skip`.

import { useCallback, useEffect, useRef, useState } from "react";

const PREFIX = "somprity-draft:";
const SAVE_DELAY_MS = 900;

export type DraftEntries = [string, string][];
export type StoredDraft = { savedAt: number; entries: DraftEntries };

/** Null until every part is known, which stops a draft keyed on "undefined". */
export function draftKey(...parts: (string | null | undefined)[]): string | null {
  return parts.some((p) => !p) ? null : PREFIX + parts.join(":");
}

const FIELD = ["INPUT", "SELECT", "TEXTAREA"];

/**
 * Every named field in the form, in document order. Unchecked boxes are stored
 * as "" rather than dropped, so restoring can untick what the editor unticked —
 * FormData would simply omit them and the box would stay as it was.
 */
export function readFormEntries(form: HTMLFormElement): DraftEntries {
  const out: DraftEntries = [];
  for (const el of Array.from(form.elements)) {
    if (!FIELD.includes(el.tagName)) continue;
    const f = el as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
    if (!f.name || f.disabled) continue;
    if (f instanceof HTMLInputElement) {
      if (f.type === "file" || f.type === "submit" || f.type === "button") continue;
      if (f.type === "checkbox") {
        out.push([f.name, f.checked ? "on" : ""]);
        continue;
      }
      if (f.type === "radio") {
        if (f.checked) out.push([f.name, f.value]);
        continue;
      }
    }
    out.push([f.name, f.value]);
  }
  return out;
}

/** Writes a draft back into the uncontrolled fields. `skip` leaves the rest to the caller. */
export function applyFormEntries(
  form: HTMLFormElement,
  entries: DraftEntries,
  skip: (name: string) => boolean = () => false,
) {
  // Repeated names (repeater rows) are consumed in order by the fields holding them.
  const queues = new Map<string, string[]>();
  for (const [name, value] of entries) {
    if (skip(name)) continue;
    const q = queues.get(name);
    if (q) q.push(value);
    else queues.set(name, [value]);
  }

  for (const el of Array.from(form.elements)) {
    if (!FIELD.includes(el.tagName)) continue;
    const f = el as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
    if (!f.name || f.disabled || skip(f.name)) continue;
    const q = queues.get(f.name);
    if (!q || q.length === 0) continue;
    const value = q.shift() as string;
    if (f instanceof HTMLInputElement && f.type === "checkbox") f.checked = value === "on";
    else if (f instanceof HTMLInputElement && f.type === "radio") f.checked = f.value === value;
    else f.value = value;
  }
}

/** First value stored under a name, for rebuilding a controlled child. */
export const entryValue = (entries: DraftEntries, name: string): string =>
  entries.find(([n]) => n === name)?.[1] ?? "";

/** Every value stored under a name, in order — one per repeater row. */
export const entryValues = (entries: DraftEntries, name: string): string[] =>
  entries.filter(([n]) => n === name).map(([, v]) => v);

function readStored(key: string): StoredDraft | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredDraft;
    return typeof parsed?.savedAt === "number" && Array.isArray(parsed.entries) ? parsed : null;
  } catch {
    return null;
  }
}

export function useFormAutosave({
  formRef,
  storageKey,
}: {
  formRef: React.RefObject<HTMLFormElement | null>;
  storageKey: string | null;
}) {
  const [pending, setPending] = useState<StoredDraft | null>(null);
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null);
  const [storageError, setStorageError] = useState(false);

  // The form as it was when the page opened. Only a change from this is work
  // worth keeping, so merely opening a story never leaves a draft behind.
  const baseline = useRef<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const changed = useCallback(() => {
    const form = formRef.current;
    if (!form || baseline.current === null) return null;
    const entries = readFormEntries(form);
    return JSON.stringify(entries) === baseline.current ? null : entries;
  }, [formRef]);

  const writeNow = useCallback(() => {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
    const entries = changed();
    if (!storageKey || !entries) return;
    try {
      const savedAt = Date.now();
      localStorage.setItem(storageKey, JSON.stringify({ savedAt, entries }));
      setLastSavedAt(savedAt);
      setStorageError(false);
    } catch {
      // Private mode, or the quota is full. Say so rather than fail silently:
      // the editor needs to know their work is not being kept.
      setStorageError(true);
    }
  }, [changed, storageKey]);

  /** Forget the draft. Called on a successful save and when the editor discards it. */
  const clear = useCallback(() => {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
    try {
      if (storageKey) localStorage.removeItem(storageKey);
    } catch {
      // nothing stored, nothing to remove
    }
    setPending(null);
    setLastSavedAt(null);
    // The form has just been saved, so its current state is the new baseline.
    const form = formRef.current;
    if (form) baseline.current = JSON.stringify(readFormEntries(form));
  }, [formRef, storageKey]);

  const accept = useCallback(() => setPending(null), []);

  // Baseline, then offer whatever was stored. Reading localStorage during
  // render would not match the server's HTML, so it happens here, past a
  // microtask — state is never set synchronously inside the effect body.
  useEffect(() => {
    const form = formRef.current;
    if (!form || !storageKey) return;
    baseline.current = JSON.stringify(readFormEntries(form));
    let alive = true;
    void (async () => {
      await Promise.resolve();
      if (!alive) return;
      const stored = readStored(storageKey);
      if (stored) setPending(stored);
    })();
    return () => {
      alive = false;
    };
  }, [formRef, storageKey]);

  // Debounced save on any edit anywhere in the form.
  useEffect(() => {
    const form = formRef.current;
    if (!form || !storageKey) return;
    const onEdit = () => {
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(writeNow, SAVE_DELAY_MS);
    };
    form.addEventListener("input", onEdit);
    form.addEventListener("change", onEdit);
    return () => {
      form.removeEventListener("input", onEdit);
      form.removeEventListener("change", onEdit);
    };
  }, [formRef, storageKey, writeNow]);

  // A hidden tab may never come back, and a refresh gives no second chance:
  // write immediately rather than wait out the debounce.
  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === "hidden") writeNow();
    };
    const onUnload = (e: BeforeUnloadEvent) => {
      writeNow();
      if (changed()) e.preventDefault();
    };
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("beforeunload", onUnload);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("beforeunload", onUnload);
      // Navigating away inside the admin unmounts us without either event.
      writeNow();
    };
  }, [changed, writeNow]);

  return { pending, lastSavedAt, storageError, clear, accept };
}
