"use client";

import { motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Figma iPhone export @2x including device chrome + drop shadow */
const PHONE_IMG = { width: 796, height: 742 } as const;

export type CaptainCardData = {
  key: string;
  index: string;
  accent: boolean;
  label: string;
  title: string;
  desc: string;
  imageSrc: string;
};

type CaptainCardProps = {
  card: CaptainCardData;
  index: number;
};

/**
 * Figma 23134:6342 / 6285 / 6246 (AR) · 6536 / 6479 / 6440 (EN)
 * Desktop card: ~411×640, radius 32, pad 32, gap 16; phone top 300, body ~275.
 * Accent (#87c55d) uses forest text; others use #364f28 + white / #c3e2b1.
 */
export function CaptainCard({ card, index }: CaptainCardProps) {
  const reduce = useReducedMotion();

  return (
    <motion.article
      className={cn(
        "relative flex w-full flex-col gap-3 overflow-hidden rounded-[24px] px-5 pt-6 pb-0",
        "sm:gap-4 sm:rounded-[28px] sm:px-6 sm:pt-7",
        // Framer tablet (810): full-width 400px card, copy on the start side, phone on the end side
        "md:max-lg:h-[400px] md:max-lg:pe-[380px] md:max-lg:pt-8",
        "lg:h-[560px] lg:rounded-[32px] lg:gap-4 lg:px-7 lg:pt-7",
        "xl:h-[640px] xl:gap-4 xl:px-8 xl:pt-8",
        card.accent ? "bg-lime" : "bg-[#364f28]",
      )}
      initial={reduce ? false : { opacity: 0.001, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.7, delay: 0.06 * index, ease: EASE }}
    >
      <div
        className={cn(
          "relative z-[1] flex w-full items-center justify-between text-[15px] leading-[1.5] sm:text-[16px] xl:text-[18px]",
          card.accent ? "text-forest" : "text-[#c3e2b1]",
        )}
      >
        <p className="font-medium">{card.label}</p>
        <p className="font-[family-name:var(--font-body)] font-semibold tabular-nums">
          {card.index}
        </p>
      </div>

      {/* Figma Spacer 10×8 — desktop only */}
      <div className="relative z-[1] hidden h-2 w-2.5 shrink-0 xl:block" aria-hidden />

      <h3
        className={cn(
          "relative z-[1] text-[28px] font-bold leading-[1.25] sm:text-[32px] xl:text-[40px]",
          card.accent ? "text-forest" : "text-white",
        )}
      >
        {card.title}
      </h3>

      <p
        className={cn(
          "relative z-[1] max-w-[22rem] text-[15px] font-normal leading-[1.5] sm:text-[16px] xl:max-w-none xl:text-[18px]",
          card.accent ? "text-forest" : "text-white",
        )}
      >
        {card.desc}
      </p>

      {/*
        Phone mockup — Figma absolute top 300, body ~275 with shadow bbox ~398.
        Mobile: flow below copy. lg+: absolute, clipped by card overflow.
      */}
      <div className="relative z-0 mt-6 flex w-full justify-center sm:mt-8 md:max-lg:absolute md:max-lg:end-0 md:max-lg:top-8 md:max-lg:mt-0 md:max-lg:w-[400px] lg:absolute lg:inset-x-0 lg:top-auto lg:bottom-0 lg:mt-0 xl:top-[300px] xl:bottom-auto">
        <Image
          src={card.imageSrc}
          alt=""
          width={PHONE_IMG.width}
          height={PHONE_IMG.height}
          unoptimized
          className={cn(
            "pointer-events-none h-auto select-none",
            // Framer mobile: phone body ~252px wide, bottom clipped by the card
            "w-[365px] max-w-none shrink-0 sm:w-[min(100%,300px)] sm:max-w-[300px]",
            "md:max-lg:w-[398px] md:max-lg:max-w-[398px]",
            "lg:w-[min(100%,340px)] lg:max-w-[340px]",
            "xl:w-[398px] xl:max-w-[398px]",
          )}
          sizes="(min-width: 1280px) 398px, (min-width: 1024px) 340px, 300px"
          priority={index === 0}
        />
      </div>
    </motion.article>
  );
}
