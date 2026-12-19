import { notFound } from "next/navigation";
import { hasLocale } from "@/lib/i18n";
import { getDictionary } from "@/i18n/dict";
import { StubPage } from "@/components/stub-page";

export default async function MethodologyPage({ params }: PageProps<"/[lang]/methodology">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const d = getDictionary(lang);
  return <StubPage d={d} title={d.pages.methodology.title} lede={d.pages.methodology.lede} />;
}
