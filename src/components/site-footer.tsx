import Link from "next/link";
import type { Locale } from "@/lib/i18n";
import { href, numberFmt } from "@/lib/i18n";
import type { Dict } from "@/i18n/dict";

/** A column of links in the dark footer block. */
function FootCol({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-[0.8rem] font-semibold tracking-[0.04em] text-sheet/50">{title}</h3>
      {/* below the desktop grid the links pair up, so a column is four rows and not eight */}
      <ul className="mt-3 grid grid-cols-2 gap-x-5 gap-y-2.5 text-[0.95rem] lg:grid-cols-1 lg:gap-y-2">{children}</ul>
    </div>
  );
}

function FootLink({ to, label }: { to: string; label: string }) {
  return (
    <li>
      <Link className="text-sheet/85 no-underline transition-colors hover:text-orange" href={to}>
        {label}
      </Link>
    </li>
  );
}

export function SiteFooter({ lang, d }: { lang: Locale; d: Dict }) {
  const bn = lang === "bn";
  const f = d.footer;
  // Mirrors the header nav, which mirrors the homepage.
  const sections = [
    { label: d.nav.watch, to: href(lang, "/incidents") },
    { label: d.sections.factCheck, to: href(lang, "/fact-checks") },
    { label: d.sections.opinion, to: href(lang, "/opinion") },
    { label: d.nav.facts, to: href(lang, "/faith-facts") },
    { label: d.sections.video, to: href(lang, "/videos") },
    { label: d.sections.articles, to: href(lang, "/articles") },
    { label: d.nav.resources, to: href(lang, "/resources") },
    { label: d.nav.campaigns, to: href(lang, "/campaigns") },
  ];

  const participate = [
    { label: f.tip, to: href(lang, "/contact") },
    { label: f.reel, to: href(lang, "/contact") },
    { label: f.volunteer, to: href(lang, "/contact") },
    { label: f.quiz, to: `${href(lang, "/campaigns")}#quiz` },
  ];

  const org = [
    { label: f.about, to: href(lang, "/about") },
    { label: f.team, to: `${href(lang, "/about")}#team` },
    { label: f.methodology, to: href(lang, "/methodology") },
    { label: f.privacy, to: href(lang, "/privacy") },
    { label: f.contact, to: href(lang, "/contact") },
  ];

  // No handles published yet, so these are labels rather than dead links.
  const social = ["FB", "IG", "YT", "TT"];

  return (
    <footer className="border-t border-rule">
      <div className="bg-navy-deep text-sheet/80">
        <div className="khata-pad mx-auto max-w-[80rem] py-9">
          <div className="grid gap-y-7 lg:grid-cols-24 lg:gap-8">
            {/* brand */}
            <div className="lg:col-span-7">
              <img src={`/brand/Somprity-${lang}-Reverse.svg`} alt={bn ? "সম্প্রীতি" : "Somprity"} className="h-9 w-auto" />
              <p className="mt-3 max-w-[30ch] text-[0.95rem] leading-[1.6] text-sheet/75">{f.tagline}</p>
              <p className="mt-1 text-[0.95rem] text-sheet/55">{f.built}</p>
              <ul aria-label={f.follow} className="mt-5 flex gap-2.5">
                {social.map((s) => (
                  <li
                    key={s}
                    className="grid size-9 place-items-center rounded-full border border-sheet/25 text-[0.78rem] font-medium text-sheet/70"
                  >
                    {s}
                  </li>
                ))}
              </ul>
            </div>

            <nav aria-label={f.sections} className="lg:col-span-4">
              <FootCol title={f.sections}>
                {sections.map((s) => (
                  <FootLink key={s.label} to={s.to} label={s.label} />
                ))}
              </FootCol>
            </nav>

            <nav aria-label={f.participate} className="lg:col-span-4">
              <FootCol title={f.participate}>
                {participate.map((s) => (
                  <FootLink key={s.label} to={s.to} label={s.label} />
                ))}
              </FootCol>
            </nav>

            <nav aria-label={f.org} className="lg:col-span-4">
              <FootCol title={f.org}>
                {org.map((s) => (
                  <FootLink key={s.label} to={s.to} label={s.label} />
                ))}
              </FootCol>
            </nav>

            {/* newsletter: shown as designed, but there is nowhere to send it yet */}
            <div className="lg:col-span-5">
              <h3 className="text-[0.8rem] font-semibold tracking-[0.04em] text-sheet/50">{f.newsletter}</h3>
              <p className="mt-3 max-w-[32ch] text-[0.95rem] leading-[1.6] text-sheet/75">{f.newsletterSub}</p>
              <div className="mt-3 flex max-w-[22rem] items-stretch rounded-[3px] border border-sheet/25">
                <input
                  type="email"
                  disabled
                  placeholder={f.email}
                  aria-label={f.email}
                  className="w-full bg-transparent px-3 py-2 text-[0.92rem] text-sheet outline-none placeholder:text-sheet/40 disabled:cursor-not-allowed"
                />
                <span className="shrink-0 bg-orange px-4 py-2 text-[0.9rem] font-medium text-sheet opacity-80">{f.send}</span>
              </div>
              <p className="mt-2 text-[0.8rem] text-sheet/45">{f.soon}</p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-t border-sheet/15 pt-5 text-[0.82rem] text-sheet/55">
            <p>
              © {numberFmt(lang).format(2026).replace(/[,٬]/g, "")} {f.rights} · {f.sample}
            </p>
            <p>{f.mapCredit}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
