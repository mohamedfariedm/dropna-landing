import { getTranslations } from "next-intl/server";
import type { LegalView } from "@/components/legal/LegalPage";
import type { LegalDocument } from "@/lib/api/types";
import { privacyMock } from "@/lib/api/mocks/privacy";
import { termsMock } from "@/lib/api/mocks/terms";
import { publicEnv } from "@/lib/env";
import { getCmsPage } from "./api";
import { findSection, findSections, pick } from "./helpers";
import type {
  CmsLocale,
  CmsPage,
  CtaBannerContent,
  LegalHeaderContent,
  PolicyBlock,
  PolicyHighlightsContent,
  PolicySectionContent,
} from "./types";

type LegalSlug = "privacy" | "terms";

/**
 * Privacy / Terms page data. CMS first; every field or section the CMS does not
 * have yet is taken from the design copy.
 */
export async function getLegalView(slug: LegalSlug, locale: CmsLocale): Promise<LegalView> {
  const [page, t, tNav] = await Promise.all([
    getCmsPage(slug, locale),
    getTranslations({ locale, namespace: slug }),
    getTranslations({ locale, namespace: "common.nav" }),
  ]);

  const design = fromBundled(slug === "privacy" ? privacyMock : termsMock, locale, {
    counter: t("pageIndex"),
    title: t("title"),
    subtitle: t("intro"),
    home: tNav("home"),
    updatedLabel: t("updatedLabel"),
    readTimeLabel: t("readTimeLabel"),
    tocTitle: t("tocTitle"),
    summaryTitle: t("summaryTitle"),
    summarySubtitle: t("summarySubtitle"),
    ctaTitle: t("cta.title"),
    ctaEmailPrefix: t("cta.emailPrefix"),
    ctaContact: t("cta.contact"),
  });

  return page ? fromCms(page, design) : design;
}

function fromCms(page: CmsPage, design: LegalView): LegalView {
  const header = findSection<LegalHeaderContent>(page, "legal-header") ?? {};
  const highlights = findSection<PolicyHighlightsContent>(page, "policy-highlights");
  const cta = findSection<CtaBannerContent>(page, "cta-banner");
  const tocNumber = new Map((header.toc ?? []).map((entry) => [entry.id, entry.number]));

  const updated = header.lastUpdatedDate
    ? `${pick(header.lastUpdatedLabel, design.meta[0]?.split(":")[0] ?? "")}: ${header.lastUpdatedDate}`
    : (design.meta[0] ?? "");
  const meta = [updated, pick(header.readTime, design.meta[1] ?? "")].filter(Boolean);

  const sections = findSections<PolicySectionContent>(page, "policy-section")
    .filter((section) => section.content.title || section.content.blocks?.length)
    .map((section, index) => ({
      id: section.id,
      number: tocNumber.get(section.id) ?? String(index + 1).padStart(2, "0"),
      title: section.content.title ?? "",
      blocks: section.content.blocks ?? [],
    }));
  const highlightItems = (highlights?.items ?? []).map((item) => item.text ?? "").filter(Boolean);

  return {
    counter: pick(header.counter, design.counter),
    title: pick(header.title, design.title),
    subtitle: pick(header.subtitle, design.subtitle),
    breadcrumbHome: pick(header.breadcrumbHome, design.breadcrumbHome),
    breadcrumbCurrent: pick(header.breadcrumbCurrent, pick(header.title, design.breadcrumbCurrent)),
    homeUrl: pick(header.homeUrl, "/"),
    meta,
    tocTitle: pick(header.tocTitle, design.tocTitle),
    highlights: {
      title: pick(highlights?.title, design.highlights?.title ?? ""),
      subtitle: pick(highlights?.subtitle, design.highlights?.subtitle ?? ""),
      items: highlightItems.length ? highlightItems : (design.highlights?.items ?? []),
    },
    sections: sections.length ? sections : design.sections,
    cta: {
      title: pick(cta?.title, design.cta?.title ?? ""),
      text: pick(cta?.text, design.cta?.text ?? ""),
      buttonLabel: pick(cta?.buttonLabel, design.cta?.buttonLabel ?? ""),
      buttonUrl: pick(cta?.buttonUrl, design.cta?.buttonUrl ?? "/contact"),
    },
  };
}

function fromBundled(
  doc: LegalDocument,
  locale: CmsLocale,
  copy: Record<
    | "counter"
    | "title"
    | "subtitle"
    | "home"
    | "updatedLabel"
    | "readTimeLabel"
    | "tocTitle"
    | "summaryTitle"
    | "summarySubtitle"
    | "ctaTitle"
    | "ctaEmailPrefix"
    | "ctaContact",
    string
  >,
): LegalView {
  const updated = new Intl.DateTimeFormat(locale === "ar" ? "ar-SA" : "en-GB", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(doc.updatedAt));

  return {
    counter: copy.counter,
    title: copy.title,
    subtitle: copy.subtitle,
    breadcrumbHome: copy.home,
    breadcrumbCurrent: copy.title,
    homeUrl: "/",
    meta: [
      `${copy.updatedLabel}: ${updated}`,
      `${copy.readTimeLabel}: ${doc.readTimeMinutes} ${locale === "ar" ? "دقائق" : "min"}`,
    ],
    tocTitle: copy.tocTitle,
    highlights: {
      title: copy.summaryTitle,
      subtitle: copy.summarySubtitle,
      items: doc.summary.map((item) => item.text[locale]),
    },
    sections: doc.sections.map((section) => {
      const blocks: PolicyBlock[] = [];
      if (section.body[locale]) blocks.push({ kind: "paragraph", text: section.body[locale] });
      if (section.bullets?.length) {
        blocks.push({
          kind: "list",
          boxed: section.highlighted,
          items: section.bullets.map((bullet) => ({ text: bullet[locale] })),
        });
      }
      return { id: section.id, number: section.number, title: section.title[locale], blocks };
    }),
    cta: {
      title: copy.ctaTitle,
      text: `${copy.ctaEmailPrefix} ${publicEnv.NEXT_PUBLIC_SUPPORT_EMAIL}`,
      buttonLabel: copy.ctaContact,
      buttonUrl: "/contact",
    },
  };
}
