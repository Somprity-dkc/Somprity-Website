import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { hasLocale, href, type Locale } from "@/lib/i18n";
import { getDictionary } from "@/i18n/dict";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/about">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const d = getDictionary(lang);
  return pageMeta({ lang, path: "/about", title: d.seo.about.title, description: d.seo.about.description });
}

export default async function AboutPage({ params }: PageProps<"/[lang]/about">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const l = lang as Locale;
  const d = getDictionary(l);
  const a = d.pages.about;

  return (
    <div className="pb-9">
      {/* ---- masthead ---- */}
      <header className="khata-pad mx-auto max-w-[80rem] pt-5">
        <p className="text-[0.85rem] font-medium text-orange-ink">{a.kicker}</p>
        <div className="mt-2 grid gap-5 lg:grid-cols-24 lg:gap-8">
          <h1 className="font-display text-[clamp(2.2rem,5vw,3.6rem)] font-normal leading-[1.08] tracking-[-0.02em] text-navy lg:col-span-13">
            {a.title}
          </h1>
          <p className="max-w-[46ch] self-end text-[1.08rem] leading-[1.7] text-navy-soft lg:col-span-11">{a.lede}</p>
        </div>
        <figure className="mt-6">
          <div className="relative aspect-[21/9] overflow-hidden bg-sheet-2">
            <Image src="/art/harmony-courtyard.webp" alt="" fill priority sizes="100vw" className="object-cover" />
          </div>
          <figcaption className="mt-2 text-[0.78rem] text-navy-soft">{a.heroCaption}</figcaption>
        </figure>
      </header>

      {/* ---- the team ---- */}
      <section id="team" aria-labelledby="team-title" className="khata-pad mx-auto max-w-[80rem] scroll-mt-20 pb-7 pt-7 lg:pb-9 lg:pt-9">
        <div className="border-t border-rule pt-6">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b-2 border-navy pb-2">
            <h2 id="team-title" className="font-display text-[clamp(1.5rem,2.4vw,1.9rem)] font-normal text-navy">
              {d.team.title}
            </h2>
            <p className="text-[0.9rem] text-navy-soft">{d.team.sub}</p>
          </div>
          <ul className="mt-6 grid grid-cols-2 gap-x-5 gap-y-7 sm:gap-x-8 lg:grid-cols-4">
            {d.team.members.map((m) => (
              <li key={m.id}>
                <div className="relative aspect-[4/5] overflow-hidden rounded-t-full rounded-b-[3px] bg-sheet-2">
                  <Image src={`/team/${m.id}.webp`} alt={m.name} fill sizes="(min-width:1024px) 15rem, 45vw" className="object-cover object-top" />
                </div>
                <h3 className="mt-3 font-display text-[1.1rem] font-normal leading-snug text-navy">{m.name}</h3>
                <p className="mt-0.5 text-[0.85rem] leading-snug text-navy-soft">{m.role}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---- close ---- */}
      <section aria-labelledby="cta" className="khata-pad mx-auto max-w-[80rem]">
        <div className="grid gap-5 border-t border-rule pt-6 lg:grid-cols-24 lg:items-end lg:gap-8">
          <div className="lg:col-span-14">
            <h2 id="cta" className="font-display text-[clamp(1.6rem,3vw,2.3rem)] font-normal leading-[1.15] text-navy">
              {a.ctaTitle}
            </h2>
            <p className="mt-2 max-w-[48ch] text-[1.02rem] leading-[1.65] text-navy-soft">{a.ctaBody}</p>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 lg:col-span-10 lg:justify-end">
            <Link href={href(l, "/contact")} className="group/more inline-flex items-center gap-2.5 no-underline">
              <span className="text-[0.95rem] font-medium text-navy transition-colors group-hover/more:text-orange-ink">{a.ctaPrimary}</span>
              <span
                aria-hidden
                className="grid size-7 place-items-center bg-orange text-sheet transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/more:translate-x-1"
              >
                <ArrowRight size={15} />
              </span>
            </Link>
            <Link
              href={href(l, "/methodology")}
              className="text-[0.95rem] text-navy-soft no-underline underline-offset-4 transition-colors hover:text-navy hover:underline"
            >
              {a.ctaSecondary}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
