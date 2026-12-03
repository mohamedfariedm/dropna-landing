import { setRequestLocale, getTranslations } from "next-intl/server";
import { LegalPage } from "@/components/legal/LegalPage";
import { routing, type AppLocale } from "@/i18n/routing";
import { getLegalView } from "@/lib/cms/legal";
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
  const t = await getTranslations({ locale, namespace: "terms" });
  return buildMetadata({
    locale: locale as AppLocale,
    title: t("meta.title"),
    description: t("meta.description"),
    path: "/terms",
  });
}

export default async function Terms({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const view = await getLegalView("terms", locale as AppLocale);

  return <LegalPage view={view} />;
}
