import { getDebunks, getIncidents, getPosts } from "@/lib/data";
import { absolute, monthToIso, SITE_URL } from "@/lib/seo";

/**
 * A Bangla RSS feed of the newest work. News aggregators and readers expect
 * one from a publication, and it is a route search engines follow.
 *
 * Bangla only: the feed names a single language, and Bangla is the site's own.
 * English readers have /en and the sitemap.
 */

const escape = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function item(title: string, link: string, description: string, date?: string) {
  return `    <item>
      <title>${escape(title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <description>${escape(description)}</description>${date ? `\n      <pubDate>${new Date(date).toUTCString()}</pubDate>` : ""}
    </item>`;
}

export async function GET() {
  const [incidents, debunks, posts] = await Promise.all([getIncidents(), getDebunks(), getPosts()]);

  const items = [
    ...debunks
      .slice(0, 20)
      .map((d) => item(d.claim_bn, absolute(`/fact-checks/${d.slug}`), d.finding_bn, monthToIso(d.month))),
    ...incidents
      .slice(0, 20)
      .map((i) => item(i.title_bn, absolute(`/incidents/${i.slug}`), i.summary_bn, monthToIso(i.month))),
    ...posts.slice(0, 20).map((p) => item(p.title_bn, absolute(`/articles/${p.slug}`), p.kind_bn)),
  ].join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>সম্প্রীতি</title>
    <link>${SITE_URL}</link>
    <description>ধর্মীয় বিদ্বেষ ও গুজব প্রতিরোধে বাংলাদেশের তরুণদের উদ্যোগ।</description>
    <language>bn-BD</language>
    <atom:link href="${absolute("/feed.xml")}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: { "content-type": "application/rss+xml; charset=utf-8", "cache-control": "public, max-age=3600" },
  });
}
