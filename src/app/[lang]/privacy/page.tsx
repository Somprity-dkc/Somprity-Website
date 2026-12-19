import { notFound } from "next/navigation";
import { hasLocale } from "@/lib/i18n";
import { getDictionary } from "@/i18n/dict";
import { StubPage } from "@/components/stub-page";

export default async function PrivacyPage({ params }: PageProps<"/[lang]/privacy">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const d = getDictionary(lang);
  return <StubPage d={d} title={d.pages.privacy.title} lede={d.pages.privacy.lede} />;
}
