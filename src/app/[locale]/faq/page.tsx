import { setRequestLocale, getTranslations } from "next-intl/server";
import { FaqPage } from "@/components/faq/FaqPage";
import { routing, type AppLocale } from "@/i18n/routing";
import { getCmsFaqServer, getCmsPage } from "@/lib/cms/api";
import { designFaq } from "@/lib/cms/fallbacks";
import { findSection } from "@/lib/cms/helpers";
import type { FaqHeaderContent, HelpCardContent } from "@/lib/cms/types";
import { buildMetadata } from "@/lib/seo";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "faq" });
  return buildMetadata({
    locale: locale as AppLocale,
    title: t("meta.title"),
    description: t("meta.description"),
    path: "/faq",
  });
}

export default async function Faq({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const lang = locale as AppLocale;
  const [page, initial, t] = await Promise.all([
    getCmsPage("faq", lang),
    getCmsFaqServer(lang),
    getTranslations({ locale, namespace: "faq.filters" }),
  ]);
  const fallback = designFaq(lang, {
    booking: t("booking"),
    payment: t("payment"),
    safety: t("safety"),
    account: t("account"),
  });

  return (
    <FaqPage
      header={findSection<FaqHeaderContent>(page, "faq-header")}
      help={findSection<HelpCardContent>(page, "help-card")}
      initial={initial}
      fallback={fallback}
    />
  );
}
