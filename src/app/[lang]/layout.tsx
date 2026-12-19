import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Tiro_Bangla, Anek_Bangla, Amiri, Tiro_Devanagari_Sanskrit, Noto_Sans_Brahmi } from "next/font/google";
import "../globals.css";
import { hasLocale, locales, type Locale } from "@/lib/i18n";
import { alternates, SITE_NAME, SITE_URL } from "@/lib/seo";
import { OrganizationLd, WebSiteLd } from "@/components/json-ld";
import { getDictionary } from "@/i18n/dict";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SmoothScroll } from "@/components/smooth-scroll";
import { ScrollChoreography } from "@/components/scroll-choreography";
import { ImageFade } from "@/components/image-fade";
import { ScrollTop } from "@/components/scroll-top";
import { MarginGutters } from "@/components/margin-gutters";
import { InkFilters } from "@/components/ink-filters";

// Display: Tiro Bangla (Tiro's Bangla, Devanagari and Latin were drawn to sit together).
const tiro = Tiro_Bangla({ subsets: ["bengali", "latin"], weight: "400", style: ["normal", "italic"], variable: "--font-tiro", display: "swap" });
const anek = Anek_Bangla({ subsets: ["bengali", "latin"], variable: "--font-anek", axes: ["wdth"], display: "swap" });
// Script words only: not preloaded, so they never block first paint.
const amiri = Amiri({ subsets: ["arabic"], weight: ["400", "700"], variable: "--font-arabic", display: "swap", preload: false });
const deva = Tiro_Devanagari_Sanskrit({ subsets: ["devanagari"], weight: "400", variable: "--font-deva", display: "swap", preload: false });
const brahmi = Noto_Sans_Brahmi({ subsets: ["brahmi"], weight: "400", variable: "--font-brahmi", display: "swap", preload: false });

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const d = getDictionary(lang);
  // Site-wide defaults only. Each page sets its own title, description,
  // canonical and hreflang through pageMeta — the alternates used to live
  // here, which told a crawler that the English version of every page was the
  // English homepage.
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: d.meta.title, template: `%s | ${SITE_NAME[lang]}` },
    description: d.meta.description,
    applicationName: SITE_NAME[lang],
    alternates: alternates(lang, "/"),
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
    },
    openGraph: {
      type: "website",
      title: d.meta.title,
      description: d.meta.description,
      siteName: SITE_NAME[lang],
      locale: lang === "bn" ? "bn_BD" : "en_GB",
      images: ["/art/faiths-map.webp"],
    },
    twitter: { card: "summary_large_image", title: d.meta.title, description: d.meta.description },
  };
}

export const viewport: Viewport = { themeColor: "#f4f4f2" };

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const d = getDictionary(lang);
  return (
    <html lang={lang} suppressHydrationWarning className={`${tiro.variable} ${anek.variable} ${amiri.variable} ${deva.variable} ${brahmi.variable}`}>
      <body className="min-h-dvh antialiased" suppressHydrationWarning>
        {/* `js` switches on the hidden starting state the scroll reveals animate out
            of. The timer is the way back: if the scripts never arrive — a blocked
            chunk, a bad network, an extension — nothing would ever reveal them, and
            the page would read as blank. ScrollChoreography cancels it on mount. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "document.documentElement.classList.add('js');" +
              "window.__revealFallback=setTimeout(function(){document.documentElement.classList.add('reveal-all')},3000)",
          }}
        />
        <OrganizationLd lang={lang as Locale} />
        <WebSiteLd lang={lang as Locale} />
        <InkFilters />
        <MarginGutters />
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded focus:bg-navy focus:px-4 focus:py-2 focus:text-sheet">
          {d.nav.skip}
        </a>
        <SmoothScroll />
        <ScrollChoreography />
        <ImageFade />
        <SiteHeader lang={lang} d={d.nav} />
        <main id="main">{children}</main>
        <SiteFooter lang={lang} d={d} />
        <ScrollTop label={lang === "bn" ? "উপরে ফিরুন" : "Back to top"} />
      </body>
    </html>
  );
}
