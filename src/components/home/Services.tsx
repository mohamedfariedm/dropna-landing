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
  /* Every item the dashboard returns is rendered; the bundled copy only fills the first four. */
  const cmsItems = content?.items ?? [];
  const count = cmsItems.length > 0 ? cmsItems.length : SLOTS.length;
  const cards: Card[] = Array.from({ length: count }, (_, i) => {
    const slot = SLOTS[i % SLOTS.length]!;
    const item = cmsItems[i];
    const bundled = i < SLOTS.length;
    return {
      title: pick(item?.title, bundled ? t(`items.${slot.key}.title`) : ""),
      desc: pick(item?.subtitle, bundled ? t(`items.${slot.key}.desc`) : ""),
      image: pick(item?.image, slot.image),
    };
  });
  const groups = chunk(cards, 4);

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

        {/* The bento block (tall + short per column) repeats for every four items. */}
        <div className="flex w-full flex-col gap-6">
          {groups.map((group, g) => (
            <BentoGroup key={g} cards={group} />
          ))}
        </div>
      </div>
    </section>
  );
}

function chunk<T>(list: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out;
}

/*
 * Heights come from two custom properties so partial groups can be derived from
 * them: a full-height card equals short + gap + tall, a half card is (short + tall) / 2.
 */
const SIZES = "[--s:260px] [--t:440px] md:[--s:300px] md:[--t:520px] xl:[--s:336px] xl:[--t:640px]";
const SHORT = "h-[var(--s)]";
const TALL = "h-[var(--t)]";
const FULL = "h-[var(--t)] md:h-[calc(var(--s)+var(--t)+24px)]";
const HALF = "h-[var(--s)] md:h-[calc((var(--s)+var(--t))/2)]";

/**
 * One bento block. Items 0-3 are the designed pattern (scheduled, solo, instant,
 * shared); a trailing group of 1-3 items re-flows so no column is left with a gap.
 * The first DOM column sits on the visual left in both directions.
 */
function BentoGroup({ cards }: { cards: Card[] }) {
  const [first, second, third, fourth] = cards as [Card, Card?, Card?, Card?];
  const n = cards.length;

  if (n === 1) {
    return (
      <div className={cn("grid w-full", SIZES)}>
        <ServiceCard {...first} className={FULL} delay={0} />
      </div>
    );
  }

  const columns: [Card, string][][] =
    n === 4
      ? [[[second!, SHORT], [fourth!, TALL]], [[first, TALL], [third!, SHORT]]]
      : n === 3
        ? [[[second!, HALF], [third!, HALF]], [[first, FULL]]]
        : [[[second!, TALL]], [[first, TALL]]];

  return (
    <div className={cn("grid w-full gap-6 md:grid-cols-2", SIZES)}>
      {columns.map((column, c) => (
        <div
          key={c}
          className={cn("flex flex-col gap-6", c === 0 ? "md:rtl:order-2" : "md:rtl:order-1")}
        >
          {column.map(([card, size], i) => (
            <ServiceCard key={i} {...card} className={size} delay={c * 0.06 + i * 0.12} />
          ))}
        </div>
      ))}
    </div>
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