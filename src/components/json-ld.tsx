import { absolute, SITE_NAME, SITE_URL } from "@/lib/seo";
import { href, type Locale } from "@/lib/i18n";

/**
 * Structured data: the same facts the page already shows, written out in the
 * shape a search engine reads. There was none on the site at all, which for a
 * fact-checking publication is a real loss — a checked claim cannot reach
 * Google's fact-check surfaces without ClaimReview, however good the page is.
 *
 * Every block is rendered from what the page already displays. Marking up a
 * claim the page does not make would be lying to a crawler, and Google treats
 * it as spam besides.
 */

function Script({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      // The payload is built here from our own data, never from user input.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

/** Who publishes the site. Rendered once, in the layout. */
export function OrganizationLd({ lang }: { lang: Locale }) {
  return (
    <Script
      data={{
        "@context": "https://schema.org",
        "@type": "NewsMediaOrganization",
        name: SITE_NAME[lang],
        alternateName: lang === "bn" ? "Somprity" : "সম্প্রীতি",
        url: absolute(href(lang, "/")),
        logo: absolute("/icon.svg"),
        description:
          lang === "bn"
            ? "ধর্মীয় বিদ্বেষ ও গুজব প্রতিরোধে বাংলাদেশের তরুণদের উদ্যোগ।"
            : "A youth initiative against religious hate and rumours in Bangladesh.",
        foundingLocation: { "@type": "Place", name: "Bangladesh" },
        knowsLanguage: ["bn", "en"],
      }}
    />
  );
}

/** The site itself, so a search engine can offer the search box. */
export function WebSiteLd({ lang }: { lang: Locale }) {
  return (
    <Script
      data={{
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: SITE_NAME[lang],
        url: absolute(href(lang, "/")),
        inLanguage: lang === "bn" ? "bn-BD" : "en-GB",
        publisher: { "@type": "Organization", name: SITE_NAME[lang], url: SITE_URL },
      }}
    />
  );
}

/** A piece of writing: article, guide, opinion column or video page. */
export function ArticleLd({
  lang,
  path,
  headline,
  description,
  image,
  published,
  author,
  section,
}: {
  lang: Locale;
  path: string;
  headline: string;
  description?: string;
  image?: string;
  published?: string;
  author?: string;
  section?: string;
}) {
  const url = absolute(href(lang, path));
  return (
    <Script
      data={{
        "@context": "https://schema.org",
        "@type": "NewsArticle",
        headline,
        ...(description ? { description } : {}),
        image: [absolute(image ?? "/art/faiths-map.webp")],
        inLanguage: lang === "bn" ? "bn-BD" : "en-GB",
        mainEntityOfPage: { "@type": "WebPage", "@id": url },
        url,
        ...(published ? { datePublished: published } : {}),
        ...(section ? { articleSection: section } : {}),
        author: author
          ? { "@type": "Person", name: author }
          : { "@type": "Organization", name: SITE_NAME[lang], url: SITE_URL },
        publisher: {
          "@type": "Organization",
          name: SITE_NAME[lang],
          url: SITE_URL,
          logo: { "@type": "ImageObject", url: absolute("/icon.svg") },
        },
      }}
    />
  );
}

/** Google's own verdict vocabulary. Ours maps onto it one for one. */
const RATING: Record<string, { value: number; name: { bn: string; en: string } }> = {
  true: { value: 5, name: { bn: "সত্য", en: "True" } },
  false: { value: 1, name: { bn: "ভুয়া", en: "False" } },
  misleading: { value: 2, name: { bn: "বিভ্রান্তিকর", en: "Misleading" } },
  context: { value: 3, name: { bn: "প্রেক্ষাপট দরকার", en: "Needs context" } },
  unverified: { value: 3, name: { bn: "অযাচাইকৃত", en: "Unverified" } },
};

/**
 * A checked claim. This is what can put a fact-check into Google's fact-check
 * carousel, and it is the single highest-value piece of markup on the site.
 */
export function ClaimReviewLd({
  lang,
  path,
  claim,
  finding,
  verdict,
  published,
}: {
  lang: Locale;
  path: string;
  claim: string;
  finding: string;
  verdict: string;
  published?: string;
}) {
  const rating = RATING[verdict] ?? RATING.unverified;
  const url = absolute(href(lang, path));

  return (
    <Script
      data={{
        "@context": "https://schema.org",
        "@type": "ClaimReview",
        url,
        inLanguage: lang === "bn" ? "bn-BD" : "en-GB",
        claimReviewed: claim,
        ...(published ? { datePublished: published } : {}),
        author: {
          "@type": "Organization",
          name: SITE_NAME[lang],
          url: SITE_URL,
        },
        reviewRating: {
          "@type": "Rating",
          ratingValue: rating.value,
          bestRating: 5,
          worstRating: 1,
          alternateName: rating.name[lang],
        },
        itemReviewed: {
          "@type": "Claim",
          appearance: { "@type": "CreativeWork", name: finding },
        },
      }}
    />
  );
}

/** Where the page sits, so the trail shows in a result rather than a raw URL. */
export function BreadcrumbLd({
  lang,
  trail,
}: {
  lang: Locale;
  trail: Array<{ name: string; path: string }>;
}) {
  return (
    <Script
      data={{
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: trail.map((step, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: step.name,
          item: absolute(href(lang, step.path)),
        })),
      }}
    />
  );
}
