import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { hasLocale, monthFmt, t, type Locale } from "@/lib/i18n";
import { getDictionary } from "@/i18n/dict";
import { pageMeta } from "@/lib/seo";
import meta from "@/data/bd-meta.json";
import { sampleBody, type Verification } from "@/data/samples";
import { getHarmonyStories, getIncidents, getPosts } from "@/lib/data";
import { ArticlePage, type ArticleMeta } from "@/components/article/article-page";

type Meta = { districts: { id: string; bn: string; en: string }[] };
const districts = (meta as Meta).districts;
const districtName = (id: string, lang: Locale) => {
  const d = districts.find((x) => x.id === id);
  return d ? (lang === "bn" ? d.bn : d.en) : id;
};

const VERDICT_CLASS: Record<Verification, string> = {
  verified: "text-teal",
  awaiting: "text-gold",
  false: "text-overprint",
  misleading: "text-orange",
};

/** Both the verified incidents and the harmony stories are district-pinned events, so they share this route. */
const findEvent = async (slug: string) => {
  const incidents = await getIncidents();
  const inc = incidents.find((i) => i.slug === slug);
  if (inc) return { ...inc, harmony: false as const };
  const stories = await getHarmonyStories();
  const story = stories.find((h) => h.slug === slug);
  return story ? { ...story, verification: undefined, sources: [], harmony: true as const } : undefined;
};

export async function generateStaticParams() {
  const incidents = await getIncidents();
  const harmonyStories = await getHarmonyStories();
  return [...incidents, ...harmonyStories].flatMap((e) => [
    { lang: "bn", slug: e.slug },
    { lang: "en", slug: e.slug },
  ]);
}

export async function generateMetadata({ params }: PageProps<"/[lang]/incidents/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  const e = await findEvent(slug);
  if (!hasLocale(lang) || !e) return {};
  return pageMeta({
    lang,
    path: `/incidents/${e.slug}`,
    title: lang === "bn" ? e.title_bn : e.title_en,
    description: lang === "bn" ? e.summary_bn : e.summary_en,
    type: "article",
  });
}

export default async function IncidentDetail({ params }: PageProps<"/[lang]/incidents/[slug]">) {
  const posts = await getPosts();
  const { lang, slug } = await params;
  if (!hasLocale(lang)) notFound();
  const e = await findEvent(slug);
  if (!e) notFound();
  const l = lang as Locale;
  const d = getDictionary(l);
  const bn = l === "bn";
  const place = districtName(e.district, l);
  const when = monthFmt(l).format(new Date(`${e.month}-01T00:00:00Z`));
  const status = e.harmony ? d.sections.opinion : d.map.status[e.verification];

  const meta: ArticleMeta = {
    kicker: `${e.harmony ? t(e, "kind", l) : d.front.watch} · ${place}`,
    title: t(e, "title", l),
    standfirst: t(e, "summary", l),
    author: bn ? "জোবায়ের আহমাদ" : "Jobair Ahmad",
    role: bn ? "ওসিন্ট ও ডিজিটাল তথ্য যাচাই" : "OSINT, digital verification",
    portrait: "/team/jobair.webp",
    date: when,
    minutes: 4,
    hero: e.harmony ? "/art/harmony-courtyard.webp" : "/art/fact-mock-photo.webp",
    heroCaption: bn ? "নমুনা চিত্র: এটি বাস্তব কোনো ঘটনার ছবি নয়।" : "Sample illustration: not a photograph of a real event.",
    tags: [place, when],
    sources: e.sources.length
      ? e.sources.map((src) => ({ title: t(src, "title", l), publisher: bn ? "সূত্র" : "Source" }))
      : [{ title: bn ? "স্থানীয় প্রতিনিধির বক্তব্য" : "Interview with a local representative", publisher: bn ? "সম্প্রীতি" : "Somprity" }],
    related: e.harmony ? undefined : { title: t(e, "title", l), verdict: status, verdictClass: VERDICT_CLASS[e.verification] },
  };

  return <ArticlePage lang={l} d={d} meta={meta} body={sampleBody} readNext={posts} />;
}
