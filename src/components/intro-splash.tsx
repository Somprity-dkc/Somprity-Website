"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { Locale } from "@/lib/i18n";
import { scriptClass, scriptWords } from "@/data/script-words";

const DURATION_MS = 3600;
const MESSAGES = [
  { bn: "ভিন্ন ধর্ম, এক জীবন।", en: "Different faiths, shared lives." },
  { bn: "গুজব ছড়ায় অনলাইনে, ক্ষতি হয় পাড়ায়।", en: "Rumours spread online. Harm lands close to home." },
  { bn: "শেয়ার করার আগে যাচাই করুন।", en: "Before you share, check." },
];

/**
 * Editorial logo reveal splash playing on every page load/refresh using the silent H.264 brand videos (~290 KB).
 * Sequences three meaningful lines across a 3.6s reveal before wiping up into the page.
 * Skips under prefers-reduced-motion.
 */
export function IntroSplash({ lang }: { lang: Locale }) {
  const [show, setShow] = useState(false);
  const [msgIdx, setMsgIdx] = useState(0);

  const dismiss = () => {
    delete document.documentElement.dataset.intro;
    window.dispatchEvent(new Event("somprity:intro-done"));
    setShow(false);
  };

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    document.documentElement.dataset.intro = "playing";
    setShow(true);
    setMsgIdx(0);
    const t1 = window.setTimeout(() => setMsgIdx(1), 1200);
    const t2 = window.setTimeout(() => setMsgIdx(2), 2400);
    // Safety fallback so splash never traps a visitor if video playback stalls.
    const tEnd = window.setTimeout(dismiss, DURATION_MS + 400);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(tEnd);
      delete document.documentElement.dataset.intro;
    };
  }, []);

  const bn = lang !== "en";
  const src = bn ? "/brand/Somprity-Reveal-Bangla.mp4" : "/brand/Somprity-Reveal-English.mp4";
  const activeMsg = MESSAGES[msgIdx];

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={bn ? "সম্প্রীতি পরিচিতি" : "Somprity intro"}
          initial={{ clipPath: "inset(0 0 0% 0)" }}
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
          onClick={dismiss}
          className="fixed inset-0 z-[100] flex cursor-pointer flex-col items-center justify-center overflow-hidden bg-paper px-6 text-center"
        >
          <motion.div
            initial={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -36 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="flex w-full max-w-[46rem] flex-col items-center"
          >
            {/* Brand reveal video */}
            <video
              src={src}
              autoPlay
              muted
              playsInline
              preload="auto"
              onLoadedMetadata={(e) => {
                // play the brand reveal faster so the splash never holds the page
                e.currentTarget.playbackRate = 1.75;
              }}
              onEnded={dismiss}
              onError={(e) => {
                console.warn("Intro splash video failed to load", e);
                dismiss();
              }}
              className="w-[min(78vw,22rem)] max-w-full"
            />

            {/* Delicate animated alpana / botanical hairline divider echoing the 4 brand colors */}
            <svg viewBox="0 0 420 34" className="mt-2 h-8 w-full max-w-[26rem] overflow-visible" fill="none" aria-hidden>
              {/* Left & right flowing golden stem lines */}
              <motion.path
                d="M192 17 C150 17, 118 17, 74 17 Q54 17, 42 10 Q54 17, 42 24"
                stroke="#c89324"
                strokeWidth="1.5"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 0.9 }}
                transition={{ duration: 0.65, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              />
              <motion.path
                d="M228 17 C270 17, 302 17, 346 17 Q366 17, 378 10 Q366 17, 378 24"
                stroke="#c89324"
                strokeWidth="1.5"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 0.9 }}
                transition={{ duration: 1.0, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
              />
              {/* Tiny botanical leaf arcs */}
              <motion.path
                d="M106 17 Q98 6, 86 9 Q92 17, 106 17 Z"
                stroke="#0f6e64"
                strokeWidth="1.2"
                fill="rgb(15 110 100 / 0.14)"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.4, delay: 0.55, ease: [0.16, 1, 0.3, 1] }}
                style={{ transformOrigin: "106px 17px" }}
              />
              <motion.path
                d="M314 17 Q322 6, 334 9 Q328 17, 314 17 Z"
                stroke="#c8553d"
                strokeWidth="1.2"
                fill="rgb(200 85 61 / 0.14)"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.95, ease: [0.16, 1, 0.3, 1] }}
                style={{ transformOrigin: "314px 17px" }}
              />
              {/* Four-color center blossom diamond echoing the quotation-mark logo */}
              <motion.g
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 320, damping: 20, delay: 0.4 }}
                style={{ transformOrigin: "210px 17px" }}
              >
                <circle cx="210" cy="7" r="3.2" fill="#c8553d" />
                <circle cx="220" cy="17" r="3.2" fill="#0f6e64" />
                <circle cx="210" cy="27" r="3.2" fill="#c89324" />
                <circle cx="200" cy="17" r="3.2" fill="#14213d" />
                <circle cx="210" cy="17" r="2" fill="#f4f4f2" stroke="#c89324" strokeWidth="1" />
              </motion.g>
              {/* Delicate end pearls */}
              <motion.circle cx="28" cy="17" r="2.2" fill="#14213d" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.7 }} />
              <motion.circle cx="392" cy="17" r="2.2" fill="#0f6e64" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1.15 }} />
            </svg>

            {/* Timed message sequence running all the way through the reveal */}
            <div className="mt-6 flex min-h-[5.5rem] w-full items-center justify-center overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.h2
                  key={msgIdx}
                  initial={{ y: 24, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -24, opacity: 0 }}
                  transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                  className={`font-display text-[clamp(1.85rem,4.5vw,3.1rem)] font-normal leading-[1.22] tracking-[-0.01em] ${
                    msgIdx === 2 ? "text-teal-deep" : "text-navy"
                  }`}
                >
                  {bn ? activeMsg.bn : activeMsg.en}
                </motion.h2>
              </AnimatePresence>
            </div>

            {/* Subtle step indicator dots matching the 3 messages */}
            <div className="mt-3 flex items-center gap-2" aria-hidden>
              {MESSAGES.map((_, i) => (
                <span
                  key={i}
                  className={`h-1.5 rounded-full transition-all duration-500 ${
                    i === msgIdx ? "w-6 bg-orange" : i < msgIdx ? "w-1.5 bg-teal" : "w-1.5 bg-navy/20"
                  }`}
                />
              ))}
            </div>

            {/* Echo of the Hero's five-script baseline for seamless visual handoff */}
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 0.68, y: 0 }}
              transition={{ duration: 0.6, delay: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="mt-7 flex flex-wrap items-baseline justify-center gap-x-4 gap-y-1 text-[clamp(1.05rem,1.9vw,1.35rem)] text-navy-soft"
              aria-hidden
            >
              {scriptWords.peace.map((w) => (
                <span key={w.script} className={scriptClass[w.script]} dir={w.script === "ar" ? "rtl" : undefined}>
                  {w.word}
                </span>
              ))}
            </motion.p>
          </motion.div>

          {/* Subtle gold progress rail along bottom edge */}
          <div className="pointer-events-none fixed inset-x-0 bottom-0 h-[3px] bg-navy/[0.06]" aria-hidden>
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: DURATION_MS / 1000, ease: "linear" }}
              className="h-full origin-left bg-gold"
            />
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              dismiss();
            }}
            className="fixed bottom-[max(1.5rem,env(safe-area-inset-bottom))] right-5 rounded-[4px] border border-rule bg-sheet px-5 py-2 text-[0.85rem] font-semibold text-navy-soft backdrop-blur-sm transition-colors hover:border-navy hover:text-navy sm:bottom-6 sm:right-6 sm:px-4 sm:py-1.5"
          >
            {bn ? "এড়িয়ে যান" : "Skip"}
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
