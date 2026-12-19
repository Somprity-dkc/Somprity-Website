import type { Dict } from "@/i18n/dict";

/**
 * Shell for the organisation pages the footer links to. The copy is a draft:
 * the notice says so plainly rather than pretending the page is finished.
 */
export function StubPage({ d, title, lede, children }: { d: Dict; title: string; lede: string; children?: React.ReactNode }) {
  return (
    <article className="khata-pad mx-auto max-w-[80rem] pb-9 pt-5">
      <div className="max-w-[46rem]">
        <span className="stamp !border-[1.5px] !px-1.5 !py-0 text-[0.72rem] text-orange-ink">{d.pages.draft}</span>
        <h1 className="mt-4 font-display text-[clamp(2rem,3.6vw,2.9rem)] font-normal leading-[1.12] tracking-[-0.015em] text-navy">{title}</h1>
        <p className="mt-4 text-[1.08rem] leading-[1.7] text-navy-soft">{lede}</p>
      </div>
      {children}
    </article>
  );
}
