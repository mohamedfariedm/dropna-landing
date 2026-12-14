"use client";

import { motion, useReducedMotion } from "motion/react";
import Image from "next/image";

const EASE = [0.22, 1, 0.36, 1] as const;

export type CaptainJoinLink = { store: string; href: string };

type CaptainsHeaderProps = {
  eyebrow: string;
  line1: string;
  line2: string;
  subtitle: string;
  cta: string;
  joinLinks: CaptainJoinLink[];
};

/**
 * Figma Header 23134:6238 (AR) / 23134:6432 (EN)
 * Desktop: items-end justify-between; eyebrow 18 / title 64 / sub 20 / CTA h-52.
 * Sub+CTA gap 32; Title stack gap 16.
 */
export function CaptainsHeader({
  eyebrow,
  line1,
  line2,
  subtitle,
  cta,
  joinLinks,
}: CaptainsHeaderProps) {
  const reduce = useReducedMotion();

  return (
    <div className="flex w-full flex-col gap-8 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
      <motion.div
        className="flex max-w-[560px] flex-col gap-3 sm:gap-4 xl:gap-4"
        initial={reduce ? false : { opacity: 0.001, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.35 }}
        transition={{ duration: 0.75, ease: EASE }}
      >
        <p className="text-[15px] font-medium leading-[1.5] text-[#c3e2b1] sm:text-[17px] xl:text-[18px]">
          {eyebrow}
        </p>
        <h2 className="text-[36px] font-bold leading-[1.25] text-white sm:text-[48px] xl:text-[64px]">
          <span className="block">{line1}</span>
          <span className="block">{line2}</span>
        </h2>
      </motion.div>

      <motion.div
        className="flex w-full max-w-[360px] flex-col gap-6 sm:gap-8 xl:max-w-[359px] xl:gap-8"
        initial={reduce ? false : { opacity: 0.001, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.35 }}
        transition={{ duration: 0.75, delay: 0.08, ease: EASE }}
      >
        <p className="text-[16px] font-normal leading-[1.5] text-white sm:text-[18px] xl:text-[20px]">
          {subtitle}
        </p>
        <div className="flex flex-col gap-3">
          <span className="text-[16px] font-semibold leading-[1.5] text-lime">{cta}</span>
          <div className="flex flex-wrap gap-3">
            {joinLinks.map((link) => (
              <a
                key={link.store}
                href={link.href}
                target="_blank"
                rel="noreferrer"
                className="focus-ring inline-flex h-[52px] w-fit items-center justify-center gap-2.5 rounded-full bg-lime px-6 text-[16px] font-semibold leading-none text-[#1f1f1f] transition hover:brightness-95"
              >
                {link.store}
                <Image
                  src="/assets/icons/arrow.svg"
                  alt=""
                  width={18}
                  height={18}
                  className="size-[18px] ltr:-scale-x-100"
                />
              </a>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
