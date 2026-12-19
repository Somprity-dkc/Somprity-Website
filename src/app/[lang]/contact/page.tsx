import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { hasLocale } from "@/lib/i18n";
import { getDictionary } from "@/i18n/dict";
import { pageMeta } from "@/lib/seo";
import { StubPage } from "@/components/stub-page";


export async function generateMetadata({ params }: PageProps<"/[lang]/contact">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { seo } = getDictionary(lang);
  return pageMeta({ lang, path: "/contact", title: seo.contact.title, description: seo.contact.description });
}

export default async function ContactPage({ params }: PageProps<"/[lang]/contact">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const d = getDictionary(lang);
  return <StubPage d={d} title={d.pages.contact.title} lede={d.pages.contact.lede} />;
}
