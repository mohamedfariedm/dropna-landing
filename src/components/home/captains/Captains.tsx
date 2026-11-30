"use client";

import { useLocale, useTranslations } from "next-intl";
import { publicEnv } from "@/lib/env";
import { type CaptainCardData } from "./CaptainCard";
import { CaptainsCards } from "./CaptainsCards";
import { CaptainsHeader } from "./CaptainsHeader";

const CARD_KEYS = [
  {
    key: "plans" as const,
    index: "01",
    accent: false,
    image: {
      ar: "/assets/home/captains/phone-plans-ar.png",
      en: "/assets/home/captains/phone-plans-en.png",
    },
  },
  {
    key: "subscription" as const,
    index: "02",
    accent: true,
    image: {
      ar: "/assets/home/captains/phone-subscription-ar.png",
      en: "/assets/home/captains/phone-subscription-en.png",
    },
  },
  {
    key: "create" as const,
    index: "03",
    accent: false,
    image: {
      ar: "/assets/home/captains/phone-create-ar.png",
      en: "/assets/home/captains/phone-create-en.png",
    },
  },
] as const;

/**
 * Figma 23134:6237 (AR) / 23134:6431 (EN)
 * Desktop 1440: bg #223219, px 80, py 120, gap 64; cards gap 24.
 *
 * Responsive (no mobile Figma — adapted):
 * - < lg (1024): single-column stack, no horizontal overflow
 * - ≥ lg: 3-column grid
 * - ≥ xl (1280): Figma desktop scale
 */
export function Captains() {
  const t = useTranslations("home.captains");
  const locale = useLocale();
  const joinHref =
    publicEnv.NEXT_PUBLIC_PLAY_STORE_URL ||
    publicEnv.NEXT_PUBLIC_APP_STORE_URL ||
    "#download";

  const cards: CaptainCardData[] = CARD_KEYS.map((item) => ({
    key: item.key,
    index: item.index,
    accent: item.accent,
    label: t(`items.${item.key}.label`),
    title: t(`items.${item.key}.title`),
    desc: t(`items.${item.key}.desc`),
    imageSrc: locale === "en" ? item.image.en : item.image.ar,
  }));

  return (
    <section id="captains" className="overflow-x-clip bg-forest text-white">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-10 px-5 py-14 sm:gap-12 sm:px-8 sm:py-20 md:px-10 lg:gap-14 lg:px-12 lg:py-24 xl:gap-16 xl:px-20 xl:py-[120px]">
        <CaptainsHeader
          eyebrow={t("eyebrow")}
          line1={t("line1")}
          line2={t("line2")}
          subtitle={t("subtitle")}
          cta={t("cta")}
          ctaHref={joinHref}
        />

        <CaptainsCards cards={cards} />
      </div>
    </section>
  );
}
