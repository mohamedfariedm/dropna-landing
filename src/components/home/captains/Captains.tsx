"use client";

import { useLocale, useTranslations } from "next-intl";
import { pick, pickUrl, splitTitle } from "@/lib/cms/helpers";
import type { CaptainPlansContent } from "@/lib/cms/types";
import { publicEnv } from "@/lib/env";
import { type CaptainCardData } from "./CaptainCard";
import { CaptainsCards } from "./CaptainsCards";
import { CaptainsHeader, type CaptainJoinLink } from "./CaptainsHeader";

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
export function Captains({ content }: { content?: CaptainPlansContent }) {
  const t = useTranslations("home.captains");
  const locale = useLocale();
  /* An empty link means "not set in the CMS": hide that store instead of a dead link. */
  const appStore = pickUrl(content?.ctaUrlAppStore, "");
  const playStore = pickUrl(content?.ctaUrlPlayStore, "");
  const joinLinks: CaptainJoinLink[] =
    appStore || playStore
      ? [
          ...(appStore ? [{ store: "App Store", href: appStore }] : []),
          ...(playStore ? [{ store: "Google Play", href: playStore }] : []),
        ]
      : [
          { store: "App Store", href: publicEnv.NEXT_PUBLIC_APP_STORE_URL },
          { store: "Google Play", href: publicEnv.NEXT_PUBLIC_PLAY_STORE_URL },
        ];
  const [line1, line2 = ""] = content?.title?.trim()
    ? splitTitle(content.title)
    : [t("line1"), t("line2")];

  const cards: CaptainCardData[] = CARD_KEYS.map((item, i) => {
    const cms = content?.items?.[i];
    return {
      key: item.key,
      index: item.index,
      accent: cms?.highlighted ?? item.accent,
      label: pick(cms?.eyebrow, t(`items.${item.key}.label`)),
      title: pick(cms?.title, t(`items.${item.key}.title`)),
      desc: pick(cms?.subtitle, t(`items.${item.key}.desc`)),
      // The saved CMS image wins; the bundled per-language screenshot is only the fallback.
      imageSrc: pick(cms?.image, locale === "en" ? item.image.en : item.image.ar),
    };
  });

  return (
    <section id="captains" className="overflow-x-clip bg-forest text-white">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-10 px-5 py-14 sm:gap-12 sm:px-8 sm:py-20 md:px-10 lg:gap-14 lg:px-12 lg:py-24 xl:gap-16 xl:px-20 xl:py-[120px]">
        <CaptainsHeader
          eyebrow={pick(content?.eyebrow, t("eyebrow"))}
          line1={line1}
          line2={line2}
          subtitle={pick(content?.subtitle, t("subtitle"))}
          cta={pick(content?.ctaLabel, t("cta"))}
          joinLinks={joinLinks}
        />

        <CaptainsCards cards={cards} />
      </div>
    </section>
  );
}
