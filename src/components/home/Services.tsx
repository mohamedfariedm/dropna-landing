"use client";

import { motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { WordsReveal } from "@/components/motion/WordsReveal";
import { pick } from "@/lib/cms/helpers";
import type { ServiceCardsContent } from "@/lib/cms/types";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Design slots, in the CMS item order: scheduled, solo, instant, shared. */
const SLOTS = [
  { key: "scheduled", image: "/assets/home/service-scheduled.png" },
  { key: "solo", image: "/assets/home/service-solo.png" },
  { key: "instant", image: "/assets/home/service-instant.png" },
  { key: "shared", image: "/assets/home/service-shared.png" },
] as const;

export function Services({ content }: { content?: ServiceCardsContent }) {
  const t = useTranslations("home.services");
  const reduce = useReducedMotion();
  const [scheduled, solo, instant, shared] = SLOTS.map((slot, i) => {
    const item = content?.items?.[i];
    return {
      title: pick(item?.title, t(`items.${slot.key}.title`)),
      desc: pick(item?.subtitle, t(`items.${slot.key}.desc`)),
      image: pick(item?.image, slot.image),
    };
  }) as [Card, Card, Card, Card];

  return (
    <section id="services" className="bg-[#edf6e8] px-5 py-12 md:px-6 md:py-14 xl:px-20 xl:py-20">
      <div className="mx-auto flex w-full max-w-[1280px] flex-col items-center gap-10 xl:gap-14">
        <div className="flex w-full flex-col items-start gap-2 xl:flex-row xl:items-end xl:justify-between xl:gap-10">
          <WordsReveal
            text={pick(content?.title, t("title"))}
            className="w-full max-w-[800px] text-start text-4xl leading-[1.25] font-bold tracking-normal text-[#223219] md:text-5xl xl:text-[64px]"
          />
          <motion.p
            className="text-start text-base leading-[1.6] text-[#373737] md:text-lg xl:max-w-[440px] xl:pb-2 xl:text-end xl:text-xl"
            initial={reduce ? false : { opacity: 0.001, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.8, delay: 0.3, ease: EASE }}
          >
            {pick(content?.subtitle, t("eyebrow"))}
          </motion.p>
        </div>

        {/* Framer: solo + shared column sits on the visual left in both directions */}
        <div className="grid w-full gap-6 md:grid-cols-2">
          <div className="flex flex-col gap-6 md:rtl:order-2">
            <ServiceCard
              {...solo}
              className="h-[260px] md:h-[300px] xl:h-[336px]"
              delay={0}
            />
            <ServiceCard
              {...shared}
              className="h-[440px] md:h-[520px] xl:h-[640px]"
              delay={0.12}
            />
          </div>
          <div className="flex flex-col gap-6 md:rtl:order-1">
            <ServiceCard
              {...scheduled}
              className="h-[440px] md:h-[520px] xl:h-[640px]"
              delay={0.06}
            />
            <ServiceCard
              {...instant}
              className="h-[260px] md:h-[300px] xl:h-[336px]"
              delay={0.18}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

type Card = { title: string; desc: string; image: string };

function ServiceCard({
  title,
  desc,
  image,
  className,
  delay,
}: {
  title: string;
  desc: string;
  image: string;
  className?: string;
  delay: number;
}) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reduce ? false : "hidden"}
      whileInView="shown"
      viewport={{ once: true, amount: 0.25 }}
      variants={{
        hidden: { opacity: 0.001, y: 70, scale: 0.97 },
        shown: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.9, delay, ease: EASE } },
      }}
    >
      <article className={cn("group relative h-full overflow-hidden rounded-[32px]", className)}>
        <motion.div
          className="absolute inset-0"
          variants={{
            hidden: { scale: 1.14 },
            shown: { scale: 1, transition: { duration: 1.4, delay, ease: EASE } },
          }}
        >
          <Image
            src={image}
            alt={title}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
          />
        </motion.div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-60 bg-gradient-to-b from-transparent to-[rgba(34,50,25,0.85)]" />
        <div className="absolute inset-x-0 bottom-0 flex flex-col items-start gap-1 p-6 text-start sm:p-8 xl:p-10">
          <h3 className="text-[28px] leading-[1.25] font-bold tracking-normal text-white md:text-4xl xl:text-[48px]">
            {title}
          </h3>
          <p className="text-[15px] leading-[1.6] font-medium text-white md:text-base xl:text-lg">{desc}</p>
        </div>
      </article>
    </motion.div>
  );
}