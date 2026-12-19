import { numberFmt, type Locale } from "@/lib/i18n";

/**
 * Head of an archive page: the same words as the homepage section it came
 * from, so "see all" lands somewhere the reader recognises.
 */
export function SectionPage({
  lang,
  title,
  lede,
  count,
  countLabel,
  children,
}: {
  lang: Locale;
  title: string;
  lede: string;
  count?: number;
  countLabel?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="khata-pad mx-auto max-w-[80rem] pb-9 pt-5">
      <header className="border-b-2 border-navy pb-3">
        <div className="flex items-baseline justify-between gap-4">
          <h1 className="font-display text-[clamp(2rem,3.6vw,2.9rem)] font-normal leading-[1.12] tracking-[-0.015em] text-navy">{title}</h1>
          {count !== undefined && countLabel && (
            <span className="shrink-0 text-[0.86rem] text-navy-soft">
              {numberFmt(lang).format(count)} {countLabel}
            </span>
          )}
        </div>
        <p className="mt-2 max-w-[52ch] text-[1.02rem] leading-[1.65] text-navy-soft">{lede}</p>
      </header>
      <div className="mt-6">{children}</div>
    </div>
  );
}
