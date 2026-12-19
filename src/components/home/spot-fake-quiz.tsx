"use client";

import { useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { CheckCircle2, RotateCcw, SearchCheck, XCircle } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { numberFmt } from "@/lib/i18n";
import { BaselineHead } from "@/components/script/baseline-head";

type Case = {
  id: string;
  tag_bn: string;
  tag_en: string;
  claim_bn: string;
  claim_en: string;
  options: Array<{ text_bn: string; text_en: string; ok: boolean }>;
  explain_bn: string;
  explain_en: string;
};

const CASES: Case[] = [
  {
    id: "old-photo",
    tag_bn: "নমুনা কেস ১",
    tag_en: "Sample Case 1",
    claim_bn: "“গত রাতে শহরের উপাসনালয়ে আগুন!” — কিন্তু ছবির রাস্তায় কোনো সাইনবোর্ড স্পষ্ট নয়, আর সূর্যের ছায়াও দিনের বেলার।",
    claim_en: "“Fire at a local place of worship last night!” — yet street signs are unclear and the shadows look like daylight.",
    options: [
      { text_bn: "তাৎক্ষণিক সবাইকে ফরোয়ার্ড করা", text_en: "Forward immediately to warn everyone", ok: false },
      { text_bn: "রিভার্স ইমেজ সার্চ করে ছবির প্রথম প্রকাশের তারিখ দেখা", text_en: "Reverse image search to find the original date & place", ok: true },
      { text_bn: "কমেন্টের সংখ্যা বেশি মানেই খবর সত্য ধরে নেওয়া", text_en: "Assume it's true because thousands commented", ok: false },
    ],
    explain_bn: "ভাইরাল আতঙ্কের ছবিগুলো প্রায়ই পুরোনো বা অন্য দেশের হয়ে থাকে। প্রথম ধাপ সবসময় ছবির উৎস ও তারিখ মিলিয়ে দেখা।",
    explain_en: "Viral panic photos are often years old or from another country. Always trace the original source and date first.",
  },
  {
    id: "edited-screenshot",
    tag_bn: "নমুনা কেস ২",
    tag_en: "Sample Case 2",
    claim_bn: "একজন ধর্মীয় নেতার পোস্টের স্ক্রিনশট ছড়াচ্ছে—যেখানে ফন্ট একটু বাঁকা এবং পোস্টের লিংক দেওয়া নেই।",
    claim_en: "A screenshot of a religious leader's post is spreading—with slightly mismatched font and no link to the post.",
    options: [
      { text_bn: "পোস্টের মূল প্রোফাইল ও আর্কাইভে গিয়ে আসল বক্তব্য মেলানো", text_en: "Check the original profile or archive for the real post", ok: true },
      { text_bn: "স্ক্রিনশট থাকলেই তা অকাট্য প্রমাণ ধরা", text_en: "Treat any screenshot as undeniable proof", ok: false },
      { text_bn: "ক্ষুব্ধ হয়ে পাল্টা পোস্ট দেওয়া", text_en: "Post an angry reply right away", ok: false },
    ],
    explain_bn: "যেকোনো স্ক্রিনশট কয়েক সেকেন্ডেই এডিট করা যায়। মূল অ্যাকাউন্ট, তারিখ ও নির্ভরযোগ্য সংবাদমাধ্যম ছাড়া বিশ্বাস করবেন না।",
    explain_en: "Screenshots can be faked in seconds. Never trust one without checking the live profile, date, and credible newsrooms.",
  },
  {
    id: "clipped-video",
    tag_bn: "নমুনা কেস ৩",
    tag_en: "Sample Case 3",
    claim_bn: "১২ সেকেন্ডের একটি খণ্ডিত ভিডিও ক্লিপ দেখে মনে হচ্ছে একজন বক্তা অন্য ধর্মের বিরুদ্ধে কথা বলছেন।",
    claim_en: "A 12-second clipped video makes a speaker appear to attack another faith.",
    options: [
      { text_bn: "১২ সেকেন্ডের ক্লিপেই পুরো রায় দিয়ে দেওয়া", text_en: "Judge the entire talk from the 12-second clip", ok: false },
      { text_bn: "শুধু ক্যাপশন পড়ে সিদ্ধান্ত নেওয়া", text_en: "Decide from the angry caption alone", ok: false },
      { text_bn: "পূর্ণ ভিডিও খুঁজে আগের ও পরের কথাগুলো শোনা", text_en: "Find the full video and hear what came before and after", ok: true },
    ],
    explain_bn: "খণ্ডিত ক্লিপের মাধ্যমে প্রায়ই পুরো বক্তব্যের উল্টো অর্থ দাঁড় করানো হয়। পূর্ণ ভিডিও না শুনে শেয়ার করা উচিত নয়।",
    explain_en: "Short clips routinely flip a speaker's actual meaning. Never share a clip before checking the full context.",
  },
];

/** Interactive 3-case micro-game teaching practical OSINT verification habits. */
export function SpotFakeQuiz({ lang }: { lang: Locale }) {
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const nf = numberFmt(lang);
  const c = CASES[idx];
  const bn = lang === "bn";

  const choose = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    if (c.options[i].ok) setScore((s) => s + 1);
  };

  const next = () => {
    if (idx >= CASES.length - 1) {
      setDone(true);
    } else {
      setIdx((n) => n + 1);
      setPicked(null);
    }
  };

  const reset = () => {
    setIdx(0);
    setPicked(null);
    setScore(0);
    setDone(false);
  };

  return (
    <section id="quiz" aria-labelledby="quiz-title" className="scroll-mt-20 border-t border-rule py-5 lg:py-7">
      <div className="khata-pad mx-auto max-w-[70rem]">
        <BaselineHead
          id="quiz-title"
          title={bn ? "ভুয়া তথ্য ধরুন" : "Spot the Fake"}
          sub={bn ? "তিনটি সংক্ষিপ্ত নমুনা ঘটনায় যাচাই করুন—আপনি কীভাবে সত্য খুঁজবেন।" : "Three short sample cases to practice checking before sharing."}
          theme="knowledge"
        />

        <MotionConfig reducedMotion="user">
          <div className="mt-10 rounded-[6px] border border-rule bg-sheet p-6 shadow-[0_18px_40px_-28px_rgb(20_33_61/0.35)] sm:p-8">
            <AnimatePresence mode="wait">
              {done ? (
                <motion.div
                  key="done"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="py-6 text-center"
                >
                  <SearchCheck size={42} className="mx-auto text-teal" strokeWidth={1.8} aria-hidden />
                  <h3 className="mt-4 font-display text-[clamp(1.8rem,3vw,2.5rem)] font-normal text-navy">
                    {bn
                      ? `আপনার স্কোর: ${nf.format(score)} / ${nf.format(CASES.length)}`
                      : `Your score: ${score} / ${CASES.length}`}
                  </h3>
                  <p className="mx-auto mt-2 max-w-[44ch] text-[1.05rem] text-navy-soft">
                    {score === CASES.length
                      ? bn
                        ? "দারুণ! আপনি শেয়ার করার আগে যাচাই করার মূল কৌশলগুলো জানেন।"
                        : "Great work! You spotted every key verification habit."
                      : bn
                        ? "ভালো চেষ্টা! আরেকবার খেলে প্রতিটি যাচাইয়ের ধাপ দেখে নিতে পারেন।"
                        : "Good try! Replay to review every verification clue."}
                  </p>
                  <button type="button" onClick={reset} className="ink-btn ink-btn-primary mt-6">
                    <RotateCcw size={17} aria-hidden />
                    {bn ? "আবার খেলুন" : "Play again"}
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  key={c.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-guide pb-3 text-[0.84rem]">
                    <span className="font-semibold text-orange-ink">{bn ? c.tag_bn : c.tag_en}</span>
                    <span className="tabular-nums text-navy-soft">
                      {bn
                        ? `${nf.format(idx + 1)} / ${nf.format(CASES.length)} · স্কোর ${nf.format(score)}`
                        : `${idx + 1} / ${CASES.length} · Score ${score}`}
                    </span>
                  </div>

                  <p className="mt-5 font-display text-[clamp(1.3rem,2.3vw,1.7rem)] leading-[1.4] text-navy">
                    {bn ? c.claim_bn : c.claim_en}
                  </p>

                  <ul className="mt-6 grid gap-3">
                    {c.options.map((opt, i) => {
                      const isPicked = picked === i;
                      const showOk = picked !== null && opt.ok;
                      const showBad = isPicked && !opt.ok;
                      return (
                        <li key={i}>
                          <button
                            type="button"
                            disabled={picked !== null}
                            onClick={() => choose(i)}
                            className={`flex w-full items-center justify-between gap-3 rounded-[4px] border px-4 py-3.5 text-left text-[1rem] transition-colors ${
                              showOk
                                ? "border-teal bg-teal-wash/60 font-semibold text-teal-deep"
                                : showBad
                                  ? "border-overprint bg-overprint/[0.08] text-overprint"
                                  : picked !== null
                                    ? "border-rule bg-paper/40 text-navy-soft opacity-70"
                                    : "cursor-pointer border-rule bg-paper/50 text-navy hover:border-navy/40 hover:bg-paper"
                            }`}
                          >
                            <span>{bn ? opt.text_bn : opt.text_en}</span>
                            {showOk && <CheckCircle2 size={19} className="shrink-0 text-teal" aria-hidden />}
                            {showBad && <XCircle size={19} className="shrink-0 text-overprint" aria-hidden />}
                          </button>
                        </li>
                      );
                    })}
                  </ul>

                  <AnimatePresence>
                    {picked !== null && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-guide pt-4">
                          <p className="max-w-[54ch] text-[0.98rem] leading-relaxed text-navy">
                            {bn ? c.explain_bn : c.explain_en}
                          </p>
                          <button type="button" onClick={next} className="ink-btn ink-btn-primary shrink-0">
                            {idx >= CASES.length - 1
                              ? bn
                                ? "ফলাফল দেখুন"
                                : "See result"
                              : bn
                                ? "পরের ঘটনা"
                                : "Next case"}
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </MotionConfig>
      </div>
    </section>
  );
}
