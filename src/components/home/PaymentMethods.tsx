"use client";

import { motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { WordsReveal } from "@/components/motion/WordsReveal";
import { pick } from "@/lib/cms/helpers";
import type { PaymentMethodsContent } from "@/lib/cms/types";

const EASE = [0.22, 1, 0.36, 1] as const;

const logos = [
  {
    src: "/assets/home/pay-tamara.png",
    alt: "تمارا",
    className: "h-20 w-20 mix-blend-multiply object-contain",
  },
  {
    src: "/assets/home/pay-tabby.png",
    alt: "تابي",
    className: "h-20 w-20 mix-blend-multiply object-contain",
  },
  {
    src: "/assets/home/pay-apple.png",
    alt: "Apple Pay",
    className: "h-14 w-[140px] object-contain",
  },
] as const;

type Tile =
  | { kind: "logo"; key: string; src: string; alt: string; className: string }
  | { kind: "badge"; key: string; text: string };

export function PaymentMethods({ content }: { content?: PaymentMethodsContent }) {
  const t = useTranslations("home.features.items.pay");
  const reduce = useReducedMotion();

  /*
   * The row is dir="ltr" and the design reads right-to-left (badge on the right),
   * so the CMS list (first method first) is laid out reversed.
   */
  const cmsItems = (content?.items ?? []).filter((item) => item.logo || item.name);
  const tiles: Tile[] = cmsItems.length
    ? cmsItems
        .map((item, i): Tile =>
          item.logo
            ? {
                kind: "logo",
                key: `${i}-${item.name ?? ""}`,
                src: item.logo,
                alt: item.name ?? "",
                className: "h-20 w-auto max-w-[140px] object-contain mix-blend-multiply",
              }
            : { kind: "badge", key: `${i}-${item.name}`, text: pick(item.name, t("badge")) },
        )
        .reverse()
    : [
        ...logos.map((logo): Tile => ({ kind: "logo", key: logo.alt, ...logo })),
        { kind: "badge", key: "badge", text: t("badge") },
      ];

  return (
    <section id="payment" className="bg-white px-5 py-12 md:px-6 md:py-14 xl:px-20 xl:py-20">
      <div
        dir="ltr"
        className="mx-auto flex w-full max-w-[1280px] flex-col-reverse items-end gap-6 xl:flex-row xl:items-center xl:justify-between"
      >
        <div className="grid w-full max-w-[792px] grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:justify-center xl:flex-1 xl:justify-start xl:gap-6">
          {tiles.map(
            (item, i) => (
              <motion.div
                key={item.key}
                className="min-w-0 flex-1"
                initial={reduce ? false : { opacity: 0.001, y: 36 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.8, delay: 0.07 * i, ease: EASE }}
              >
                <div className="flex h-[104px] items-center justify-center rounded-3xl bg-[#edf6e8] px-4 sm:h-[120px] xl:h-[136px]">
                  {item.kind === "logo" ? (
                    <Image
                      src={item.src}
                      alt={item.alt}
                      width={140}
                      height={80}
                      className={item.className}
                    />
                  ) : (
                    <p
                      dir="auto"
                      className="text-center text-lg leading-[1.6] font-bold tracking-[-0.02em] text-[#223219] xl:text-xl"
                    >
                      {item.text}
                    </p>
                  )}
                </div>
              </motion.div>
            ),
          )}
        </div>

        <div className="flex w-full max-w-[400px] flex-col items-end gap-4 xl:ps-10">
          <WordsReveal
            as="h3"
            dir="auto"
            text={pick(content?.title, t("title"))}
            className="w-full text-right text-[28px] leading-[1.25] font-bold tracking-normal text-[#223219] md:text-4xl xl:text-5xl"
          />
          <motion.p
            dir="auto"
            className="w-full text-right text-base leading-[1.6] text-[#373737] md:text-lg xl:text-xl"
            initial={reduce ? false : { opacity: 0.001, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.8, delay: 0.3, ease: EASE }}
          >
            {pick(content?.subtitle, t("desc"))}
          </motion.p>
        </div>
      </div>
    </section>
  );
}