"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import type { Dict } from "@/i18n/dict";
import { BaselineHead } from "@/components/script/baseline-head";

const ACCENT = [
  { ring: "ring-teal/40 group-hover:ring-teal", bar: "bg-teal" },
  { ring: "ring-orange/40 group-hover:ring-orange", bar: "bg-orange" },
  { ring: "ring-navy/35 group-hover:ring-navy", bar: "bg-navy" },
  { ring: "ring-gold/55 group-hover:ring-gold", bar: "bg-gold" },
];

const EASE = [0.16, 1, 0.3, 1] as const;

/** Compact, arched editorial team gallery with reliable staggered entrance animation. */
export function Team({ d }: { d: Dict["team"] }) {
  const reduce = useReducedMotion();

  return (
    <section id="team" aria-labelledby="team-title" className="scroll-mt-20 border-t border-rule py-5 lg:py-7">
      <div className="khata-pad mx-auto max-w-[80rem]">
        <BaselineHead id="team-title" title={d.title} sub={d.sub} theme="together" />

        <ul className="mt-10 grid grid-cols-2 gap-x-6 gap-y-10 sm:gap-x-8 lg:grid-cols-4 lg:gap-x-10">
          {d.members.map((m, i) => {
            const a = ACCENT[i % ACCENT.length];
            const delay = reduce ? 0 : i * 0.14;
            return (
              <motion.li
                key={m.id}
                initial={reduce ? false : { opacity: 0, y: 40, scale: 0.92 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ type: "spring", stiffness: 200, damping: 22, delay }}
                className="group flex flex-col items-center text-center"
              >
                {/* Arched portrait frame echoing Bengal architecture */}
                <div
                  className={`relative aspect-[4/5] w-full max-w-[12.5rem] overflow-hidden rounded-t-full rounded-b-[4px] bg-teal-wash/60 ring-1 ring-offset-4 ring-offset-paper transition-transform duration-300 group-hover:-translate-y-1.5 ${a.ring}`}
                >
                  <Image
                    src={`/team/${m.id}.webp`}
                    alt={m.name}
                    fill
                    sizes="(min-width:1024px) 13rem, 42vw"
                    className="object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
                  />
                </div>

                {/* Accent bar draws outward from center */}
                <motion.span
                  aria-hidden
                  initial={reduce ? false : { scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ duration: 0.65, delay: delay + 0.25, ease: EASE }}
                  className={`mt-4 h-[2px] w-7 origin-center rounded-full transition-all duration-300 group-hover:w-14 ${a.bar}`}
                />

                <h3 className="mt-2.5 font-display text-[1.22rem] font-normal leading-snug text-navy">
                  {m.name}
                </h3>
                <p className="mt-0.5 max-w-[20ch] text-[0.84rem] leading-snug text-navy-soft">
                  {m.role}
                </p>
              </motion.li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
