"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Menu, Search, X } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { href } from "@/lib/i18n";
import type { Dict } from "@/i18n/dict";

/**
 * Hybrid masthead: a flat two-row paper header at the top of the page
 * (brand + claim search, then the section nav), which hands over to a
 * compact dark capsule once the reader scrolls.
 */
export function SiteHeader({ lang, d }: { lang: Locale; d: Dict["nav"] }) {
  const pathname = usePathname() || "/";
  const [open, setOpen] = useState(false);
  const [stuck, setStuck] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const on = () => setStuck(window.scrollY > 150);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onDown = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  // Server render sees the internal /bn path; the browser sees the public URL. Strip either prefix.
  const bare = pathname.replace(/^\/(en|bn)(?=\/|$)/, "") || "/";
  const otherHref = href(lang === "bn" ? "en" : "bn", bare);
  const home = href(lang, "/");

  // Mirrors the homepage, in the same order the sections appear. Everything but
  // Incident Watch is a section of the front page, so the nav scrolls there; the
  // deeper archives are reached from each section's own "see all" link instead.
  // The admin sidebar mirrors this list, word for word and in this order
  // (src/components/admin/shell.tsx). Change one, change the other.
  const items = [
    { label: d.watch, to: href(lang, "/incidents"), key: "watch", active: bare.startsWith("/incidents") },
    { label: d.factChecks, to: `${home}#fact-checks`, key: "facts", active: false },
    { label: d.opinion, to: `${home}#opinion`, key: "opinion", active: false },
    { label: d.articles, to: `${home}#articles`, key: "articles", active: false },
    { label: d.video, to: `${home}#video`, key: "video", active: false },
  ];

  const LangSwitch = ({ dark }: { dark?: boolean }) => (
    <Link
      href={otherHref}
      hrefLang={lang === "bn" ? "en" : "bn"}
      aria-label={d.switchLangLabel}
      className={`shrink-0 text-[0.88rem] no-underline transition-colors ${dark ? "text-sheet/70 hover:text-sheet" : "text-navy-soft hover:text-navy"}`}
    >
      {lang === "bn" ? (
        <>
          <b className="font-medium">বাংলা</b> / EN
        </>
      ) : (
        <>
          বাংলা / <b className="font-medium">EN</b>
        </>
      )}
    </Link>
  );

  return (
    <header ref={headerRef} className="relative z-50">
      {/* ---- top state: flat paper masthead, two rows ---- */}
      <div className="khata-pad mx-auto max-w-[80rem]">
        <div className="flex h-[3.9rem] items-center gap-4">
          <Link href={home} className="group flex shrink-0 items-center no-underline">
            <img
              src={`/brand/Somprity-${lang}.svg`}
              alt={lang === "bn" ? "সম্প্রীতি" : "Somprity"}
              className="h-7 w-auto transition-transform duration-300 group-hover:scale-[1.03] sm:h-8"
            />
          </Link>

          <form
            action={href(lang, "/faith-facts")}
            role="search"
            className="ml-auto hidden max-w-[33rem] flex-1 items-center gap-2 rounded-[4px] border border-rule bg-sheet-2/50 px-3.5 py-2 md:flex"
          >
            <Search size={16} className="shrink-0 text-navy-soft" aria-hidden />
            <input
              name="q"
              type="search"
              placeholder={d.search}
              aria-label={d.searchLabel}
              className="w-full bg-transparent text-[0.94rem] text-navy outline-none placeholder:text-navy-soft"
            />
          </form>

          <div className="ml-auto flex items-center gap-3 md:ml-0">
            <LangSwitch />
            <button
              type="button"
              className="grid size-10 place-items-center rounded-[4px] border border-rule text-navy lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? d.close : d.menu}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X size={20} strokeWidth={2} /> : <Menu size={20} strokeWidth={2} />}
            </button>
          </div>
        </div>

        <nav aria-label="Primary" className="hidden border-t border-rule lg:block">
          <ul className="flex h-[2.6rem] items-center gap-7">
            {items.map((it) => (
              <li key={it.key}>
                <Link
                  href={it.to}
                  className={`relative inline-block py-1.5 no-underline transition-colors ${
                    it.active ? "text-navy" : "text-navy-soft hover:text-navy"
                  }`}
                >
                  {it.label}
                  {it.active && <span className="absolute inset-x-0 -bottom-px h-[3px] bg-orange" aria-hidden />}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      {/* ---- scrolled state: compact dark capsule ---- */}
      <div
        className={`fixed inset-x-0 top-3 z-50 px-3 transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
          stuck ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-3 opacity-0"
        }`}
        aria-hidden={!stuck}
      >
        <div className="mx-auto flex h-[3.7rem] max-w-[72rem] items-center gap-4 rounded-full bg-navy-deep/95 px-5 text-sheet backdrop-blur-md">
          <Link href={home} className="flex shrink-0 items-center no-underline" tabIndex={stuck ? 0 : -1}>
            <img src={`/brand/Somprity-${lang}-Reverse.svg`} alt={lang === "bn" ? "সম্প্রীতি" : "Somprity"} className="h-6 w-auto" />
          </Link>
          <nav aria-label="Primary" className="mx-auto hidden lg:block">
            <ul className="flex items-center gap-7 text-[0.95rem]">
              {items.map((it) => (
                <li key={it.key}>
                  <Link
                    href={it.to}
                    tabIndex={stuck ? 0 : -1}
                    className={`no-underline transition-colors ${it.active ? "text-sheet" : "text-sheet/70 hover:text-sheet"}`}
                  >
                    {it.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="ml-auto flex shrink-0 items-center gap-3 lg:ml-0">
            <Link
              href={href(lang, "/faith-facts")}
              aria-label={d.searchLabel}
              tabIndex={stuck ? 0 : -1}
              className="grid size-9 place-items-center rounded-full bg-sheet/10 text-sheet no-underline transition-colors hover:bg-sheet/20"
            >
              <Search size={16} aria-hidden />
            </Link>
            <LangSwitch dark />
            <button
              type="button"
              className="grid size-9 place-items-center rounded-full bg-sheet/10 text-sheet lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? d.close : d.menu}
              tabIndex={stuck ? 0 : -1}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X size={18} strokeWidth={2} /> : <Menu size={18} strokeWidth={2} />}
            </button>
          </div>
        </div>
      </div>

      {/* ---- mobile sheet ---- */}
      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-nav"
            aria-label="Primary"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-x-3 top-[4.6rem] z-50 overflow-hidden rounded-[6px] border border-rule bg-paper shadow-[0_24px_48px_-24px_rgb(0_0_0/0.35)] lg:hidden"
          >
            <form action={href(lang, "/faith-facts")} role="search" className="flex items-center gap-2 border-b border-rule px-4 py-3">
              <Search size={16} className="shrink-0 text-navy-soft" aria-hidden />
              <input
                name="q"
                type="search"
                placeholder={d.search}
                aria-label={d.searchLabel}
                className="w-full bg-transparent text-[0.95rem] text-navy outline-none placeholder:text-navy-soft"
              />
            </form>
            <ul className="flex flex-col divide-y divide-rule px-4">
              {items.map((it) => (
                <li key={it.key}>
                  <Link
                    href={it.to}
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-between py-3 font-display text-[1.2rem] text-navy no-underline"
                  >
                    <span>{it.label}</span>
                    {it.active && <span className="size-2 rounded-full bg-orange" aria-hidden />}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
