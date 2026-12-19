import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { hasLocale } from "@/lib/i18n";
import { getDictionary } from "@/i18n/dict";
import { pageMeta } from "@/lib/seo";
import { Campaign } from "@/components/home/campaign";
import { SpotFakeQuiz } from "@/components/home/spot-fake-quiz";


export async function generateMetadata({ params }: PageProps<"/[lang]/campaigns">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { seo } = getDictionary(lang);
  return pageMeta({ lang, path: "/campaigns", title: seo.campaigns.title, description: seo.campaigns.description });
}

export default async function CampaignsPage({ params }: PageProps<"/[lang]/campaigns">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const d = getDictionary(lang);
  return (
    <>
      <Campaign lang={lang} d={d.campaign} />
      <SpotFakeQuiz lang={lang} />
    </>
  );
}
