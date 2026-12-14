"use client";

import { motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { WordsReveal } from "@/components/motion/WordsReveal";
import { pick } from "@/lib/cms/helpers";
import type { FeatureGridContent } from "@/lib/cms/types";

const EASE = [0.22, 1, 0.36, 1] as const;

/*
 * Grid is dir="ltr"; `side` is the visual column, used for the Framer slide-in direction.
 * Slots are listed in the CMS item order (driver, promo, share, places).
 */
const cards: (FeatureCard & { key: "driver" | "promo" | "share" | "places" })[] = [
  {
    key: "driver" as const,
    icon: "/assets/home/icons/driver.svg",
    side: "right" as const,
    delay: 0.08,
    className: "order-2 xl:col-start-3 xl:row-start-1",
  },
  {
    key: "promo" as const,
    icon: "/assets/home/icons/promo.svg",
    side: "right" as const,
    delay: 0.24,
    className: "order-5 xl:col-start-3 xl:row-start-2",
  },
  {
    key: "share" as const,
    icon: "/assets/home/icons/share.svg",
    side: "left" as const,
    delay: 0,
    className: "order-1 xl:col-start-1 xl:row-start-1",
  },
  {
    key: "places" as const,
    icon: "/assets/home/icons/places.svg",
    side: "left" as const,
    delay: 0.16,
    className: "order-4 xl:col-start-1 xl:row-start-2",
  },
];

type FeatureCard = {
  key: string;
  icon: string;
  side: "left" | "right";
  delay: number;
  className: string;
};

export function SafetyFeatures({ content }: { content?: FeatureGridContent }) {
  const t = useTranslations("home.features");
  const reduce = useReducedMotion();
  const title = pick(content?.title, t("title"));
  /* Every item saved in the CMS is shown: the four designed slots first, then any extra
     items flow into additional rows below. */
  const extra = Math.max(0, (content?.items?.length ?? 0) - cards.length);
  const allCards: FeatureCard[] = [
    ...cards,
    ...Array.from({ length: extra }, (_, n) => ({
      key: `extra-${n}`,
      icon: "/assets/home/icons/driver.svg",
      side: n % 2 === 0 ? ("left" as const) : ("right" as const),
      delay: 0.1,
      className: "order-6",
    })),
  ];

  return (
    <section
      id="features"
      className="bg-[#364f28] px-5 pt-10 pb-12 text-white md:px-6 md:pb-14 xl:px-20 xl:pt-10 xl:pb-[56px]"
    >
      <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-10 xl:gap-14">
        <WordsReveal
          text={title}
          className="text-start text-4xl leading-[1.25] font-bold tracking-normal md:text-5xl xl:text-[64px]"
        />

        <div
          dir="ltr"
          className="grid grid-cols-1 gap-3.5 md:grid-cols-2 md:gap-4 xl:grid-cols-3 xl:grid-rows-[240px_240px] xl:auto-rows-[240px] xl:gap-x-[25px] xl:gap-y-6"
        >
          {allCards.map((card, i) => {
            const item = content?.items?.[i];
            return (
            <motion.div
              key={card.key}
              className={card.className}
              initial={reduce ? false : { opacity: 0.001, x: card.side === "left" ? -50 : 50, y: 30 }}
              whileInView={{ opacity: 1, x: 0, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.85, delay: card.delay, ease: EASE }}
            >
              <article
                dir="auto"
                className="flex h-full min-h-[166px] flex-col items-start justify-end rounded-[32px] bg-[#223219] p-6 text-start transition-colors duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#4b6d37] md:min-h-[240px] xl:min-h-0 xl:p-8"
              >
                <span className="mb-4 flex size-8 shrink-0 items-center justify-center overflow-hidden md:mb-8">
                  <img
                    src={pick(item?.icon, card.icon)}
                    alt=""
                    width={32}
                    height={32}
                    className="block size-full object-contain"
                  />
                </span>
                <h3 className="text-xl leading-[1.5] font-bold md:text-[22px] xl:text-2xl">
                  {pick(item?.title, isDesignKey(card.key) ? t(`items.${card.key}.title`) : "")}
                </h3>
                <p className="mt-1 text-sm leading-[1.6] text-[#c3e2b1] md:mt-2 md:text-[15px] xl:text-base">
                  {pick(item?.subtitle, isDesignKey(card.key) ? t(`items.${card.key}.desc`) : "")}
                </p>
              </article>
            </motion.div>
            );
          })}

          <motion.div
            className="relative order-3 h-[300px] overflow-hidden rounded-[32px] md:col-span-2 md:h-[496px] xl:col-span-1 xl:col-start-2 xl:row-span-2 xl:row-start-1 xl:h-auto"
            initial={reduce ? false : { opacity: 0.001, y: 50, scale: 0.94 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.95, delay: 0.1, ease: EASE }}
          >
            <Image
              src={pick(content?.image, "/assets/home/feature-seat.png")}
              alt={title}
              fill
              sizes="(max-width: 1280px) 100vw, 410px"
              className="object-cover"
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
function isDesignKey(key: string): key is "driver" | "promo" | "share" | "places" {
  return cards.some((card) => card.key === key);
}
