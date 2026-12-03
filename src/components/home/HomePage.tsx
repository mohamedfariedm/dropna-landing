"use client";

import { useTranslations } from "next-intl";
import { Fragment, type ReactNode } from "react";
import { AppFeatures } from "@/components/home/AppFeatures";
import { Captains } from "@/components/home/captains";
import { DownloadCta } from "@/components/home/DownloadCta";
import { Hero } from "@/components/home/Hero";
import { PaymentMethods } from "@/components/home/PaymentMethods";
import { RideClasses } from "@/components/home/RideClasses";
import { SafetyFeatures } from "@/components/home/SafetyFeatures";
import { SectionScrubber } from "@/components/home/SectionScrubber";
import { Services } from "@/components/home/Services";
import type { CmsPage, CmsSection } from "@/lib/cms/types";

/* eslint-disable @typescript-eslint/no-explicit-any -- each renderer gets its own section shape */
const RENDERERS: Record<string, (content: any) => ReactNode> = {
  hero: (content) => <Hero content={content} />,
  "steps-showcase": (content) => <AppFeatures content={content} />,
  "service-cards": (content) => <Services content={content} />,
  "class-list": (content) => <RideClasses content={content} />,
  "feature-grid": (content) => <SafetyFeatures content={content} />,
  "captain-plans": (content) => <Captains content={content} />,
  "payment-methods": (content) => <PaymentMethods content={content} />,
  "app-download": (content) => <DownloadCta content={content} />,
};
/* eslint-enable @typescript-eslint/no-explicit-any */

/** Design order of the home sections. */
const DESIGN_ORDER = Object.keys(RENDERERS);

/**
 * CMS sections in CMS order (unknown types skipped). Any design section the CMS
 * does not send yet is filled from the design, next to its design neighbour.
 */
function withDesignSections(page: CmsPage | null): CmsSection[] {
  const result = (page?.sections ?? []).filter((section) => section.type in RENDERERS);
  DESIGN_ORDER.forEach((type, index) => {
    if (result.some((section) => section.type === type)) return;
    const previous = DESIGN_ORDER[index - 1];
    let at = 0;
    for (let i = result.length - 1; i >= 0; i -= 1) {
      if (result[i]!.type === previous) {
        at = i + 1;
        break;
      }
    }
    result.splice(at, 0, { id: `design-${type}`, type, content: {} });
  });
  return result;
}

export function HomePage({ page }: { page: CmsPage | null }) {
  const t = useTranslations("home");

  const labels = {
    "hero.sectionLabel": t("hero.sectionLabel"),
    "app.sectionLabel": t("app.sectionLabel"),
    "services.sectionLabel": t("services.sectionLabel"),
    "classes.sectionLabel": t("classes.sectionLabel"),
    "features.sectionLabel": t("features.sectionLabel"),
    "features.pay.sectionLabel": t("features.items.pay.sectionLabel"),
    "captains.sectionLabel": t("captains.sectionLabel"),
    "download.sectionLabel": t("download.sectionLabel"),
  } as const;

  return (
    <>
      <SectionScrubber labels={labels} />
      {withDesignSections(page).map((section) => {
        const render = RENDERERS[section.type];
        return render ? <Fragment key={section.id}>{render(section.content)}</Fragment> : null;
      })}
    </>
  );
}
