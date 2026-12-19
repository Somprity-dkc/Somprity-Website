"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, animate, motion, MotionConfig, useReducedMotion } from "motion/react";
import { Check, CircleX, Heart, MessageCircle, Search, Share2 } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { numberFmt } from "@/lib/i18n";
import type { Dict } from "@/i18n/dict";
import { FAITHS } from "@/data/scripture";
import { ScriptureLeaf } from "@/components/scripture-leaf";

type D = Dict["facts"];
const VIGNETTES = [
  { src: "/art/fact-step-claim.webp", w: 900, h: 600 },
  { src: "/art/fact-step-check.webp", w: 900, h: 600 },
  { src: "/art/fact-step-context.webp", w: 900, h: 600 },
  { src: "/art/fact-step-faiths.webp", w: 960, h: 440 },
];
const ease = [0.16, 1, 0.3, 1] as const;

/**
 * Scroll story for Faith & Facts: claim spreads -> we check -> context -> every faith.
 * Desktop: text scrolls on the left, one sticky stage animates on the right.
 * Mobile: each step carries its own stage.
 */
export function FactStory({ lang, d }: { lang: Locale; d: D }) {
  const [step, setStep] = useState(0);
  const refs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setStep(Number((e.target as HTMLElement).dataset.step));
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  const nf = numberFmt(lang);

  return (
    <MotionConfig reducedMotion="user">
      <div className="mx-auto grid max-w-[80rem] px-5 pb-20 sm:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14 lg:px-12 lg:pb-28">
        {/* steps */}
        <ol className="relative">
          {/* progress rail */}
          <span className="absolute bottom-[20vh] left-[1.15rem] top-[22vh] hidden w-[2px] bg-rule lg:block" aria-hidden />
          {d.steps.map((s, i) => (
            <li key={s.title} ref={(el) => { refs.current[i] = el; }} data-step={i} className="relative flex min-h-[auto] flex-col justify-center py-7 lg:min-h-[78vh] lg:py-0">
              <div className="flex gap-5">
                <span
                  className={`relative z-10 grid size-10 shrink-0 place-items-center rounded-full font-display text-[1.15rem] font-[800] transition-colors duration-500 ${
                    step === i ? "bg-orange text-sheet" : step > i ? "bg-teal text-sheet" : "bg-sheet text-navy-soft shadow-[inset_0_0_0_2px_rgb(28_47_90/0.2)]"
                  }`}
                >
                  {step > i ? <Check size={18} strokeWidth={3} aria-hidden /> : nf.format(i + 1)}
                </span>
                <div className={`transition-opacity duration-500 lg:opacity-35 ${step === i ? "lg:!opacity-100" : ""}`}>
                  <h3 className="text-[clamp(1.6rem,2.6vw,2.3rem)] font-[800] leading-tight text-navy">{s.title}</h3>
                  <p className="mt-3 max-w-[34ch] text-[1.15rem] leading-[1.75] text-navy-soft">{s.body}</p>
                  {/* seamless watercolor vignette melted straight onto the warm paper */}
                  <figure
                    className={`relative mt-6 hidden max-w-[24rem] transition-[opacity,transform] duration-700 lg:block ${step === i ? "translate-y-0 opacity-100" : "translate-y-3 opacity-55"}`}
                  >
                    <Image
                      src={VIGNETTES[i].src}
                      alt=""
                      width={VIGNETTES[i].w}
                      height={VIGNETTES[i].h}
                      sizes="24rem"
                      className="h-auto w-full mix-blend-multiply"
                    />
                  </figure>
                </div>
              </div>
              <div className="mt-5 lg:hidden">
                <Stage step={i} lang={lang} d={d} />
              </div>
            </li>
          ))}
        </ol>

        {/* mobile sample & CTA footer */}
        <p className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[0.9rem] text-navy-soft lg:hidden">
          <span className="hand text-[1.05rem] text-orange-ink">{d.sampleTag}</span>
          <span className="inline-flex items-center gap-2 font-semibold">
            {d.cta}
            <span className="stamp !border-[1.5px] text-[0.75rem] text-orange-ink">{d.soon}</span>
          </span>
        </p>

        {/* sticky stage (desktop) */}
        <div className="hidden lg:block">
          <div className="sticky top-[12vh] py-[4vh]">
            <Stage step={step} lang={lang} d={d} />
            <p className="mt-4 flex items-center justify-between text-[0.9rem] text-navy-soft">
              <span className="hand text-[1.05rem] text-orange-ink">{d.sampleTag}</span>
              <span className="inline-flex items-center gap-2 font-semibold">
                {d.cta}
                <span className="stamp !border-[1.5px] text-[0.75rem] text-orange-ink">{d.soon}</span>
              </span>
            </p>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}

/* ---------------- stage ---------------- */

const POST_POSE = [
  { x: "0%", y: "0%", scale: 1, rotate: -1 },
  { x: "-4%", y: "0%", scale: 0.96, rotate: -2 },
  { x: "-22%", y: "-6%", scale: 0.78, rotate: -5 },
  { x: "0%", y: "0%", scale: 0.6, rotate: 0 },
];

function Stage({ step, lang, d }: { step: number; lang: Locale; d: D }) {
  return (
    <div className="khata relative overflow-hidden rounded-xl bg-sheet/35 p-3.5 shadow-[inset_0_0_0_1px_rgb(28_47_90/0.08)] [--margin-x:2.2rem] sm:aspect-[5/5.4] sm:p-0" aria-hidden>
      {/* the viral post */}
      <motion.div
        className="relative mx-auto w-[94%] max-sm:!transform-none sm:absolute sm:left-[14%] sm:top-[8%] sm:mx-0 sm:w-[72%]"
        animate={POST_POSE[step]}
        transition={{ duration: 0.9, ease }}
        style={{ transformOrigin: "50% 50%" }}
      >
        <Post step={step} lang={lang} d={d} />
      </motion.div>

      {/* step 1: magnifier + evidence slip */}
      <AnimatePresence>
        {step === 1 && (
          <>
            <motion.div
              key="lens"
              className="pointer-events-none absolute left-[22%] top-[30%] z-20 hidden sm:block"
              initial={{ opacity: 0, x: 0, y: 0 }}
              animate={{ opacity: 1, x: [0, 140, 60, 110], y: [0, 10, 50, 30] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 2.2, ease: "easeInOut" }}
            >
              <div className="relative size-24 rounded-full border-[5px] border-gold bg-sheet/15 shadow-[0_10px_24px_-6px_rgb(0_0_0/0.65),inset_0_0_0_2px_rgb(252_250_245/0.8)] ring-2 ring-navy/60 backdrop-brightness-110">
                <span className="absolute -bottom-3 -right-2 h-3.5 w-3.5 -rotate-45 rounded-sm bg-gold" />
                <span className="absolute -bottom-9 -right-6 h-11 w-3.5 -rotate-45 rounded-full bg-navy ring-1 ring-sheet/50" />
              </div>
            </motion.div>
            <motion.div
              key="evidence"
              className="polaroid relative z-20 mt-4 w-full !border !border-navy/20 !bg-paper !p-3 !shadow-[0_20px_40px_-14px_rgb(20_33_61/0.48)] sm:absolute sm:bottom-[6%] sm:right-[4%] sm:mt-0 sm:w-[52%]"
              initial={{ opacity: 0, x: 60, rotate: 8 }}
              animate={{ opacity: 1, x: 0, rotate: 3 }}
              exit={{ opacity: 0, x: 40 }}
              transition={{ duration: 0.7, ease, delay: 0.9 }}
            >
              <span className="tape -top-3 left-1/2 -translate-x-1/2 rotate-2" />
              <p className="flex items-center gap-1.5 text-[0.85rem] font-bold text-teal-deep">
                <Search size={14} strokeWidth={2.6} /> {d.evidence.title}
              </p>
              <div className="mt-2 flex gap-1.5">
                {[0, 1, 2].map((i) => (
                  <div key={i} className={`relative h-10 flex-1 overflow-hidden rounded-sm ${i === 0 ? "ring-2 ring-orange" : "opacity-60"}`}>
                    <Image src="/art/fact-mock-photo.webp" alt="" fill sizes="80px" className="object-cover grayscale" />
                  </div>
                ))}
              </div>
              <dl className="mt-2 space-y-0.5 text-[0.8rem]">
                {d.evidence.rows.map(([k, v], i) => (
                  <motion.div key={k} className="flex justify-between gap-2 border-b border-dashed border-rule py-0.5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.3 + i * 0.2 }}>
                    <dt className="text-navy-soft">{k}</dt>
                    <dd className="font-bold text-navy">{v}</dd>
                  </motion.div>
                ))}
              </dl>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* step 2: context note */}
      <AnimatePresence>
        {step === 2 && (
          <motion.div
            key="context"
            className="relative z-20 mt-4 w-full rounded-md border border-navy/20 bg-paper p-4 shadow-[0_20px_40px_-14px_rgb(20_33_61/0.48)] sm:absolute sm:right-[5%] sm:top-[18%] sm:mt-0 sm:w-[56%]"
            initial={{ opacity: 0, y: 40, rotate: 6 }}
            animate={{ opacity: 1, y: 0, rotate: 2 }}
            exit={{ opacity: 0, y: 30 }}
            transition={{ duration: 0.8, ease, delay: 0.25 }}
          >
            <span className="tape -top-3 left-6 -rotate-3" />
            <p className="font-display text-[1.1rem] font-[800] text-navy">{d.context.title}</p>
            <p className="mt-1.5 text-[0.92rem] leading-relaxed text-navy-soft">{d.context.body}</p>
            <p className="hand mt-3 text-[1.05rem] text-teal">{d.context.howTitle}</p>
            <ul className="mt-1 space-y-1">
              {d.context.how.map((h, i) => (
                <motion.li key={h} className="flex items-center gap-2 text-[0.9rem] font-semibold text-navy" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.8 + i * 0.18 }}>
                  <span className="grid size-5 place-items-center rounded-full bg-teal text-sheet"><Check size={12} strokeWidth={3.2} /></span>
                  {h}
                </motion.li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>

      {/* step 3: four faith voices around the post */}
      <AnimatePresence>
        {step === 3 && (
          <div className="relative z-20 mt-4 grid grid-cols-2 gap-2.5 sm:contents">
            {d.perspectives.map((p, i) => {
              const pos = [
                "sm:left-[3%] sm:top-[4%]",
                "sm:right-[3%] sm:top-[8%]",
                "sm:left-[4%] sm:bottom-[5%]",
                "sm:right-[3%] sm:bottom-[3%]",
              ][i];
              const tilt = [-4, 3, 2, -3][i];
              return (
                <motion.div
                  key={p.faith}
                  className={`relative z-20 drop-shadow-[0_12px_18px_rgb(28_47_90/.35)] sm:absolute sm:w-[43%] ${pos}`}
                  initial={{ opacity: 0, scale: 0.8, rotate: 0 }}
                  animate={{ opacity: 1, scale: 1, rotate: tilt }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ type: "spring", stiffness: 200, damping: 20, delay: 0.3 + i * 0.15 }}
                >
                  <ScriptureLeaf faith={FAITHS[i]} label={p.faith} text={p.text} refText={p.ref} compact />
                </motion.div>
              );
            })}
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Post({ step, lang, d }: { step: number; lang: Locale; d: D }) {
  const checked = step >= 1;
  return (
    <div className="relative rounded-xl bg-white p-3.5 shadow-[0_2px_2px_rgb(28_47_90/.06),0_22px_40px_-22px_rgb(28_47_90/.6)]">
      <div className="flex items-center gap-2.5">
        <span className="size-9 rounded-full bg-navy-soft" />
        <div className="leading-tight">
          <p className="text-[0.92rem] font-bold text-navy">{d.post.page}</p>
          <p className="text-[0.75rem] text-navy-soft">{d.post.time}</p>
        </div>
      </div>
      <p className="mt-2.5 text-[1rem] font-bold leading-snug text-navy">{d.post.claim}</p>
      <div className="relative mt-2.5 aspect-[4/3] overflow-hidden rounded-md">
        <Image src="/art/fact-mock-photo.webp" alt="" fill sizes="(min-width:1024px) 30vw, 70vw" className={`object-cover transition-[filter] duration-700 ${checked ? "grayscale-[60%]" : ""}`} />
        <AnimatePresence>
          {checked && (
            <motion.div
              key="stamp"
              className="stamp absolute left-1/2 top-1/2 !gap-2 !border-[3px] bg-sheet/70 !px-4 !py-1 font-display text-[clamp(1.6rem,3vw,2.4rem)] !font-[900] text-overprint"
              style={{ x: "-50%", y: "-50%", mixBlendMode: "normal" }}
              initial={{ scale: 2.2, opacity: 0, rotate: 0 }}
              animate={{ scale: 1, opacity: 1, rotate: -10 }}
              exit={{ opacity: 0 }}
              transition={{ type: "spring", stiffness: 420, damping: 16, delay: step === 1 ? 2.3 : 0 }}
            >
              <CircleX size={30} strokeWidth={2.6} />
              {d.verdict}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className="mt-2.5 flex items-center gap-4 text-[0.85rem] text-navy-soft">
        <span className="inline-flex items-center gap-1"><Heart size={15} /> </span>
        <span className="inline-flex items-center gap-1"><MessageCircle size={15} /></span>
        <span className={`ml-auto inline-flex items-center gap-1.5 font-semibold ${checked ? "text-overprint" : "text-navy"}`}>
          <Share2 size={15} />
          <ShareCount lang={lang} frozen={checked} />
          <span className={checked ? "line-through decoration-2" : ""}>{d.post.shares}</span>
        </span>
      </div>
      {checked && <p className="mt-1 text-right text-[0.78rem] font-bold text-overprint">{d.post.stopped}</p>}
    </div>
  );
}

/** Share counter that races upward while the claim spreads, then freezes once checked. */
function ShareCount({ lang, frozen }: { lang: Locale; frozen: boolean }) {
  const reduce = useReducedMotion();
  const [n, setN] = useState(12400);
  const nf = numberFmt(lang);
  useEffect(() => {
    if (frozen || reduce) return;
    setN(0);
    const ctl = animate(0, 12400, { duration: 2.6, ease: [0.3, 0, 0.2, 1], onUpdate: (v) => setN(Math.round(v)) });
    return () => ctl.stop();
  }, [frozen, reduce]);
  return <span className="tabular-nums">{nf.format(n)}</span>;
}
