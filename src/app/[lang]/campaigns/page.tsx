import { notFound } from "next/navigation";
import { hasLocale } from "@/lib/i18n";
import { getDictionary } from "@/i18n/dict";
import { Campaign } from "@/components/home/campaign";
import { SpotFakeQuiz } from "@/components/home/spot-fake-quiz";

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
