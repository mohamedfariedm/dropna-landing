"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";
import { WordsReveal } from "@/components/motion/WordsReveal";
import { pick } from "@/lib/cms/helpers";
import type { StepsShowcaseContent } from "@/lib/cms/types";

const EASE = [0.22, 1, 0.36, 1] as const;
const FLOAT_EASE = [0.44, 0, 0.56, 1] as const;

const phones = [
  {
    key: "track" as const,
    image: "/assets/home/phone-track.png",
    captionOrder: "order-3 md:order-none",
    captionDelay: 0.3,
    phoneDelay: 0.28,
    className: "absolute top-[11.85%] left-[10.28%] hidden h-[101.4%] w-[22.5%] md:block",
    screen: "top-[2%] left-[4%] h-[96%] w-[92%] rounded-[38px]",
    radius: "rounded-[48px]",
    cmsClassName: "absolute top-[13%] bottom-0 left-[4.6%] hidden w-[34%] md:block",
  },
  {
    key: "choose" as const,
    image: "/assets/home/phone-choose.png",
    captionOrder: "order-2 md:order-none",
    captionDelay: 0,
    phoneDelay: 0,
    className: "absolute top-[6%] left-[37.36%] z-10 hidden h-[114%] w-[25.35%] md:block",
    screen: "top-[2%] left-[4.1%] h-[96%] w-[91.5%] rounded-[47px]",
    radius: "rounded-[60px]",
    cmsClassName: "absolute top-[5%] bottom-0 left-[33%] z-10 hidden w-[34%] md:block",
  },
  {
    key: "book" as const,
    image: "/assets/home/phone-destination.png",
    captionOrder: "order-1 md:order-none",
    captionDelay: 0.15,
    phoneDelay: 0.14,
    className: "absolute top-[11.85%] left-[67.22%] hidden h-[101.4%] w-[22.5%] md:block",
    screen: "top-[2%] left-[4%] h-[96%] w-[92%] rounded-[38px]",
    radius: "rounded-[48px]",
    cmsClassName: "absolute top-[13%] bottom-0 left-[61.5%] hidden w-[34%] md:block",
  },
] as const;

/** Position of each phone in the CMS `items` list (book, choose, track). */
const CMS_INDEX = { book: 0, choose: 1, track: 2 } as const;

const rise = { opacity: 0, y: 160, scale: 0.96 };

export function AppFeatures({ content }: { content?: StepsShowcaseContent }) {
  const t = useTranslations("home.app");
  const reduce = useReducedMotion();
  const [mobileStep, setMobileStep] = useState<keyof typeof CMS_INDEX>("choose");
  /* Text and screenshots come from the CMS; the bundled screens are the fallback. */
  const cmsImage = (key: keyof typeof CMS_INDEX) =>
    content?.items?.[CMS_INDEX[key]]?.image?.trim() || "";
  const copy = (key: keyof typeof CMS_INDEX) => {
    const item = content?.items?.[CMS_INDEX[key]];
    return {
      title: pick(item?.title, t(`items.${key}.title`)),
      desc: pick(item?.subtitle, t(`items.${key}.desc`)),
    };
  };

  return (
    <section id="app" className="relative overflow-hidden bg-[#4b6d37] text-white">
      <div className="pointer-events-none absolute top-40 left-1/2 h-[800px] w-[min(1100px,100%)] -translate-x-1/2">
        <motion.div
          className="h-full w-full origin-center bg-[radial-gradient(circle,#87c55d52_0%,#87c55d00_70%)]"
          animate={reduce ? undefined : { scale: 1.08 }}
          transition={{ duration: 7, ease: FLOAT_EASE, repeat: Infinity, repeatType: "mirror" }}
        />
      </div>
      <div className="relative px-5 pt-10 md:px-6 md:pt-10 xl:px-20 xl:pt-12">
        <WordsReveal
          text={pick(content?.title, t("title"))}
          className="mx-auto max-w-[1000px] text-center text-4xl leading-[1.25] font-bold tracking-normal text-white md:text-5xl xl:text-[64px]"
        />

        <div
          dir="ltr"
          className="relative z-10 mx-auto mt-0 flex w-full max-w-[1200px] flex-col items-center gap-5 px-0 pt-7 pb-3 md:flex-row md:items-start md:gap-[30px] md:pt-10 md:pb-1"
        >
          {phones.map((phone) => (
            <motion.div
              key={phone.key}
              className={`flex w-full flex-col items-center gap-0 text-center md:flex-1 ${phone.captionOrder}`}
              initial={reduce ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ delay: phone.captionDelay, duration: 0.9, ease: EASE }}
            >
              <button
                type="button"
                aria-pressed={mobileStep === phone.key}
                onClick={() => setMobileStep(phone.key)}
                className={`focus-ring flex w-full cursor-pointer flex-col items-center rounded-2xl px-3 py-2 text-center transition-opacity duration-300 md:pointer-events-none md:cursor-default md:p-0 md:opacity-100 ${
                  mobileStep === phone.key ? "bg-white/10 opacity-100" : "opacity-60"
                } md:bg-transparent`}
              >
                <span dir="auto" className="text-xl leading-[1.6] font-bold md:text-[22px] xl:text-2xl">
                  {copy(phone.key).title}
                </span>
                <span dir="auto" className="text-sm leading-[1.6] text-[#edf6e8] md:text-[15px] xl:text-base">
                  {copy(phone.key).desc}
                </span>
              </button>
            </motion.div>
          ))}
        </div>

        <div className="relative z-10 mx-auto mt-2 -mb-[140px] h-[577px] w-[280px] md:hidden">
          <PhoneRise delay={0} reduce={!!reduce} float>
            <AnimatePresence mode="wait">
              <motion.div
                key={mobileStep}
                className="absolute inset-0"
                initial={reduce ? false : { opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reduce ? undefined : { opacity: 0, x: -24 }}
                transition={{ duration: 0.25 }}
              >
                <PhoneFrame
                  image={phoneByKey(mobileStep).image}
                  cmsImage={cmsImage(mobileStep)}
                  alt={copy(mobileStep).title}
                  radius={phoneByKey(mobileStep).radius}
                  screen="top-[2%] left-[4.1%] h-[96%] w-[91.5%] rounded-[47px]"
                  className="absolute inset-0"
                />
              </motion.div>
            </AnimatePresence>
          </PhoneRise>
        </div>

        <div
          dir="ltr"
          className="relative z-10 hidden aspect-[1440/658] md:-mx-6 md:block xl:-mx-20 min-[1600px]:mx-auto min-[1600px]:max-w-[1440px]"
        >
          {phones.map((phone) => (
            <PhoneRise
              key={phone.key}
              className={cmsImage(phone.key) ? phone.cmsClassName : phone.className}
              delay={phone.phoneDelay}
              reduce={!!reduce}
              float={phone.key === "choose"}
            >
              <PhoneFrame
                image={phone.image}
                cmsImage={cmsImage(phone.key)}
                alt={copy(phone.key).title}
                radius={phone.radius}
                screen={phone.screen}
                className="absolute inset-0"
              />
            </PhoneRise>
          ))}
        </div>
      </div>
    </section>
  );
}

function PhoneRise({
  children,
  className = "absolute inset-0",
  delay,
  reduce,
  float,
}: {
  children: ReactNode;
  className?: string;
  delay: number;
  reduce: boolean;
  float?: boolean;
}) {
  return (
    <motion.div
      className={className}
      initial={reduce ? false : rise}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ type: "spring", bounce: 0.18, duration: 1.3, delay }}
    >
      {float && !reduce ? (
        <motion.div
          className="absolute inset-0"
          animate={{ y: -10 }}
          transition={{ delay: 1.4, duration: 4.5, ease: FLOAT_EASE, repeat: Infinity, repeatType: "mirror" }}
        >
          {children}
        </motion.div>
      ) : (
        children
      )}
    </motion.div>
  );
}

function phoneByKey(key: keyof typeof CMS_INDEX) {
  return phones.find((phone) => phone.key === key) ?? phones[1];
}

function PhoneFrame({
  image,
  cmsImage,
  alt,
  className,
  radius,
  screen,
}: {
  image: string;
  /** Screenshot saved in the CMS (the bundled screen is the fallback). */
  cmsImage?: string;
  alt: string;
  className: string;
  radius: string;
  screen: string;
}) {
  if (cmsImage) {
    /*
     * CMS screenshots are whole-device shots, cropped at the bottom with a soft margin
     * around the phone (like the Framer design). The desktop slot is sized to the phone
     * and ends at the section edge, so the shot sits on the boundary with no gap.
     */
    return (
      <div className={className}>
        <div className="absolute inset-0 max-md:-inset-x-[19%] max-md:bottom-auto max-md:h-[85%]">
          <Image
            src={cmsImage}
            alt={alt}
            fill
            sizes="520px"
            className="object-contain object-bottom max-md:object-top"
          />
        </div>
      </div>
    );
  }
  return (
    <div className={className}>
      <div
        className={`absolute inset-0 border-[3px] border-white/15 bg-[#121315] shadow-[0_40px_81px_rgba(0,0,0,0.25)] ${radius}`}
      />
      <div className={`absolute overflow-hidden bg-black ${screen}`}>
        <Image src={cmsImage || image} alt={alt} fill sizes="365px" className="object-cover object-top" />
      </div>
    </div>
  );
}
