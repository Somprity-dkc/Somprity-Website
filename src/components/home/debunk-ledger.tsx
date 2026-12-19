"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { BookOpen, ChevronDown } from "lucide-react";
import type { Debunk, DebunkVerdict } from "@/data/samples";
import { FAITHS, scripture } from "@/data/scripture";
import { FAITH_SCRIPT, ScriptureLeaf } from "@/components/scripture-leaf";
import { scriptWords, type WordTheme } from "@/data/script-words";
import type { Theme } from "@/data/scripture";

// which five-script word sits beside each scripture theme
const THEME_WORD: Record<Theme, WordTheme> = { verify: "truth", speech: "truth", respect: "peace", neighbour: "harmony" };
import Image from "next/image";
import type { Locale } from "@/lib/i18n";
import { monthFmt, numberFmt } from "@/lib/i18n";
import type { Dict } from "@/i18n/dict";

type L = Dict["facts"]["ledger"];
const ORDER: DebunkVerdict[] = ["false", "misleading", "context", "true"];
const INK: Record<DebunkVerdict, string> = {
  false: "var(--color-overprint)",
  misleading: "var(--color-orange-ink)",
  context: "var(--color-navy)",
  true: "var(--color-teal)",
};

/** Tally marks the way they're kept in a khata: four strokes, the fifth crossing them. Drawn in when scrolled into view. */
function Tally({ count, color, delay = 0 }: { count: number; color: string; delay?: number }) {
  const groups = Array.from({ length: Math.ceil(count / 5) }, (_, g) => Math.min(5, count - g * 5));
  let n = 0;
  return (
    <span className="inline-flex flex-wrap gap-x-3 gap-y-1" aria-hidden>
      {groups.map((size, g) => (
        <svg key={g} viewBox="0 0 44 34" className="h-8 w-11" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round">
          {Array.from({ length: size }, (_, i) => {
            const k = n++;
            const d = i < 4 ? `M${7 + i * 9} ${4 + (i % 2)} L${6 + i * 9} ${30 - (i % 2)}` : "M2 24 L42 9";
            return (
              <motion.path
                key={i}
                d={d}
                initial={{ pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true, amount: 0.6 }}
                transition={{ duration: 0.22, delay: delay + k * 0.09, ease: "easeOut" }}
              />
            );
          })}
        </svg>
      ))}
    </span>
  );
}

export function DebunkLedger({ lang, d, items }: { lang: Locale; d: L; items: Debunk[] }) {
  const [filter, setFilter] = useState<DebunkVerdict | "all">("all");
  const [expanded, setExpanded] = useState(false);
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const LIMIT = 6;
  const nf = numberFmt(lang);
  const mf = monthFmt(lang);
  const counts = useMemo(() => Object.fromEntries(ORDER.map((v) => [v, items.filter((i) => i.verdict === v).length])) as Record<DebunkVerdict, number>, [items]);
  const list = useMemo(
    () => items.filter((i) => filter === "all" || i.verdict === filter).sort((a, b) => b.month.localeCompare(a.month)),
    [items, filter],
  );

  return (
    <div className="border-t border-rule py-5 lg:py-7">
      <div className="khata-pad mx-auto max-w-[80rem]">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h3 className="settle text-[clamp(1.9rem,3.4vw,3rem)] font-[900] leading-tight text-navy">{d.title}</h3>
            <p className="hand settle mt-1 text-[1.3rem] text-teal">{d.sub}</p>
          </div>
          <span className="stamp !border-[1.5px] text-[0.8rem] text-orange-ink">{lang === "bn" ? "নমুনা" : "Sample"}</span>
        </div>

        <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          {/* tally ledger: sticks beside the list so the column never runs empty */}
          <div className="lg:sticky lg:top-28 lg:self-start">
            <ul role="group" aria-label={d.title}>
              {ORDER.map((v, r) => {
                const on = filter === v;
                return (
                  <li key={v}>
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => setFilter(on ? "all" : v)}
                      className={`grid w-full grid-cols-[1fr_auto] items-center gap-x-3 gap-y-2 border-b border-rule px-2 py-3 text-left transition-colors sm:grid-cols-[9rem_1fr_auto] sm:gap-y-0 ${
                        on ? "bg-sheet" : "hover:bg-sheet/60"
                      }`}
                    >
                      <span className="font-display text-[1.15rem] font-[800]" style={{ color: INK[v] }}>
                        {d.verdicts[v]}
                      </span>
                      <span className="col-span-2 order-3 sm:col-span-1 sm:order-none">
                        <Tally count={counts[v]} color={INK[v]} delay={r * 0.35} />
                      </span>
                      <span className="order-2 font-display text-[1.6rem] font-[800] tabular-nums sm:order-none" style={{ color: INK[v] }}>
                        {nf.format(counts[v])}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <button
              type="button"
              aria-pressed={filter === "all"}
              onClick={() => setFilter("all")}
              className="mt-1 flex w-full items-baseline justify-between border-b-[3px] border-double border-navy px-2 py-3 text-left"
            >
              <span className="font-display text-[1.25rem] font-[800] text-navy">{d.total}</span>
              <span className="font-display text-[2.6rem] font-[900] leading-none text-navy tabular-nums">{nf.format(items.length)}</span>
            </button>
            <p className="mt-4 text-[0.85rem] text-navy-soft">{d.sample}</p>
            <figure className="settle-tilt relative mx-auto mt-10 hidden w-[82%] lg:block" style={{ ["--tilt" as string]: "-2deg" }}>
              <div className="polaroid">
                <span className="tape -top-3 left-1/2 -translate-x-1/2 rotate-3" aria-hidden />
                <Image src="/art/ledger-books.webp" alt="" width={720} height={720} sizes="26vw" className="h-auto w-full mix-blend-multiply" />
              </div>
            </figure>
          </div>

          {/* entries */}
          <div>
            <p className="text-[0.9rem] font-semibold text-navy-soft" aria-live="polite">
              {d.showing}: {filter === "all" ? d.all : d.verdicts[filter]} · {nf.format(list.length)}
            </p>
            <motion.ol layout className="mt-3">
              <AnimatePresence initial={false} mode="popLayout">
                {(expanded ? list : list.slice(0, LIMIT)).map((it) => (
                  <DebunkEntry
                    key={it.slug}
                    it={it}
                    lang={lang}
                    d={d}
                    month={mf.format(new Date(`${it.month}-01T00:00:00Z`))}
                    open={openSlug === it.slug}
                    onToggle={() => setOpenSlug((cur) => (cur === it.slug ? null : it.slug))}
                  />
                ))}
              </AnimatePresence>
            </motion.ol>
            {list.length > LIMIT && (
              <button type="button" onClick={() => setExpanded((v) => !v)} className="mt-4 text-[1rem] font-semibold text-teal underline decoration-teal/40 underline-offset-4 hover:decoration-teal" aria-expanded={expanded}>
                {expanded ? d.less : `${d.more} (${nf.format(list.length - LIMIT)})`}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const ease = [0.16, 1, 0.3, 1] as const;

/** One ledger line. Click unfolds it like a folded sheet: finding, then four scripture slips flipping in. */
function DebunkEntry({ it, lang, d, month, open, onToggle }: { it: Debunk; lang: Locale; d: L; month: string; open: boolean; onToggle: () => void }) {
  const panelId = `debunk-${it.slug}`;
  const passages = scripture[it.theme];
  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.4, ease }}
      className={`relative border-b border-rule transition-[background-color,box-shadow,border-radius] duration-300 ${
        open ? "z-10 -mx-3 rounded-lg border-transparent bg-sheet px-3 shadow-[0_24px_48px_-28px_rgb(28_47_90/.7)] sm:-mx-5 sm:px-5" : ""
      }`}
    >
      <motion.button
        layout="position"
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={panelId}
        className="group grid w-full grid-cols-[1fr_auto] gap-x-4 gap-y-1 py-4 text-left"
      >
        <span className="font-display text-[1.12rem] font-[700] leading-snug text-navy transition-colors group-hover:text-teal">
          <span className="text-navy-soft">“</span>
          {lang === "bn" ? it.claim_bn : it.claim_en}
          <span className="text-navy-soft">”</span>
        </span>
        <motion.span
          key={open ? "press" : "rest"}
          className="stamp self-center text-[0.85rem] sm:row-span-2"
          style={{ color: INK[it.verdict] }}
          initial={open ? { scale: 1.7, rotate: 0, opacity: 0.4 } : false}
          animate={{ scale: 1, opacity: 0.95 }}
          transition={{ type: "spring", stiffness: 520, damping: 17 }}
        >
          {d.verdicts[it.verdict]}
        </motion.span>
        <span className="col-span-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.82rem] text-navy-soft/90 sm:col-span-1 sm:flex-nowrap">
          <span className="whitespace-nowrap">{d.platforms[it.platform]} · {month}</span>
          <span className="ml-1 inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-semibold text-teal opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 [@media(hover:none)]:opacity-100">
            <BookOpen size={13} aria-hidden /> {d.open}
          </span>
          <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.35, ease }} className="ml-auto text-teal">
            <ChevronDown size={16} aria-hidden />
          </motion.span>
        </span>
      </motion.button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={panelId}
            key="panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0, transition: { duration: 0.3, ease } }}
            transition={{ duration: 0.55, ease }}
            className="overflow-hidden"
            style={{ perspective: 1200 }}
          >
            {/* the fold: panel swings down from the line like an unfolded sheet */}
            <motion.div
              initial={{ rotateX: -75, y: -12 }}
              animate={{ rotateX: 0, y: 0 }}
              exit={{ rotateX: -40 }}
              transition={{ duration: 0.7, ease }}
              style={{ transformOrigin: "50% 0%" }}
              className="pb-5"
            >
              <div className="border-t border-dashed border-rule pt-4">
                <p className="text-[0.85rem] font-semibold text-navy-soft">{d.found}</p>
                <p className="mt-1 text-[1.08rem] leading-relaxed text-navy">{lang === "bn" ? it.finding_bn : it.finding_en}</p>
              </div>

              <p className="mt-5 flex items-center gap-2 font-display text-[1.05rem] font-[800] text-navy">
                <BookOpen size={18} className="text-teal" aria-hidden />
                {d.scripture}
              </p>
              <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                {FAITHS.map((f, i) => {
                  const p = passages.find((x) => x.faith === f)!;
                  const word = scriptWords[THEME_WORD[it.theme]].find((w) => w.script === FAITH_SCRIPT[f])?.word;
                  return (
                    <motion.li
                      key={f}
                      initial={{ opacity: 0, y: 22, scale: 0.96, filter: "blur(6px)" }}
                      animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
                      transition={{ duration: 0.6, ease, delay: 0.2 + i * 0.1 }}
                    >
                      <ScriptureLeaf faith={f} lang={lang} word={word} delay={0.25 + i * 0.1} label={d.faiths[f]} text={lang === "bn" ? p.text_bn : p.text_en} refText={lang === "bn" ? p.ref_bn : p.ref_en} />
                    </motion.li>
                  );
                })}
              </ul>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.li>
  );
}
