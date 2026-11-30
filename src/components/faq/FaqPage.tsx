"use client";

import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { EditorialHero } from "@/components/layout/EditorialHero";
import { Link } from "@/i18n/navigation";
import type { FaqCategory, LocaleCode } from "@/lib/api/types";
import { useFaqQuery } from "@/lib/query/queries/faq";
import { cn } from "@/lib/utils";

const categoryOrder: FaqCategory[] = [
  "booking",
  "payment",
  "safety",
  "account",
];

/** RTL inline-start first: الكل → الحجز → الدفع → الأمان → الحساب */
const chips: Array<FaqCategory | "all"> = [
  "all",
  "booking",
  "payment",
  "safety",
  "account",
];

export function FaqPage() {
  const t = useTranslations("faq");
  const tNav = useTranslations("common.nav");
  const locale = useLocale() as LocaleCode;
  const { data } = useFaqQuery(locale);
  const [filter, setFilter] = useState<FaqCategory | "all">("all");
  const [openId, setOpenId] = useState<string | null>("book-ride");
  const [query, setQuery] = useState("");

  const normalizedQuery = query.trim().toLowerCase();

  const groups = useMemo(() => {
    const items = (data?.items ?? []).filter((item) => {
      if (!normalizedQuery) return true;
      const hay = `${item.question[locale]} ${item.answer[locale]}`.toLowerCase();
      return hay.includes(normalizedQuery);
    });
    return categoryOrder
      .map((category) => ({
        category,
        items: items.filter((item) => item.category === category),
      }))
      .filter((group) => group.items.length > 0)
      .filter((group) => filter === "all" || group.category === filter);
  }, [data?.items, filter, locale, normalizedQuery]);

  const jsonLd =
    data?.items.map((item) => ({
      "@type": "Question",
      name: item.question[locale],
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer[locale],
      },
    })) ?? [];

  return (
    <div className="bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: jsonLd,
          }),
        }}
      />

      <EditorialHero
        pageIndex={t("pageIndex")}
        title={t("title")}
        subtitle={t("subtitle")}
        breadcrumbHomeLabel={tNav("home")}
        breadcrumbCurrent={tNav("faq")}
        bottomEnd={
          <label
            dir="ltr"
            className="flex h-[52px] w-full items-center gap-3 overflow-hidden rounded-full bg-white px-4 sm:h-16 sm:gap-3 sm:ps-2 sm:pe-6"
          >
            {/* Figma search is physical LTR: lime button left, icon right */}
            <button
              type="button"
              tabIndex={-1}
              className="hidden h-12 shrink-0 items-center justify-center rounded-full bg-lime px-7 text-[16px] font-semibold leading-none text-[#1f1f1f] sm:inline-flex"
            >
              {t("searchButton")}
            </button>
            <input
              type="search"
              dir="auto"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("searchPlaceholderDesktop")}
              className="min-w-0 flex-1 truncate bg-transparent text-end text-[15px] font-normal leading-[1.5] text-[#1f1f1f] outline-none placeholder:text-[#8A9484] sm:text-base"
              aria-label={t("searchPlaceholder")}
            />
            <SearchIcon />
          </label>
        }
      />

      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-8 px-4 pb-16 pt-8 sm:gap-10 sm:px-10 sm:pb-36 sm:pt-24 lg:px-20">
        <div className="flex justify-start overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div className="flex gap-2.5">
            {chips.map((key) => {
              const active = filter === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilter(key)}
                  className={cn(
                    "focus-ring shrink-0 rounded-full px-4 py-[9px] text-[14px] leading-[1.4] transition sm:px-[22px] sm:py-3 sm:text-[15px]",
                    active
                      ? "bg-forest font-semibold text-white"
                      : "bg-cream font-medium text-[#1f1f1f] hover:bg-cream/80",
                  )}
                >
                  {t(`filters.${key}`)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Accordion first → RTL right; aside second → RTL left */}
        <div className="flex flex-col gap-10 lg:flex-row lg:items-start lg:gap-16">
          <div className="flex min-w-0 flex-1 flex-col gap-10 sm:gap-12 lg:max-w-[836px]">
            {groups.length === 0 ? (
              <p className="text-[#373737]">{t("empty")}</p>
            ) : (
              groups.map((group) => (
                <section
                  key={group.category}
                  id={group.category}
                  className="flex flex-col gap-2"
                >
                  <div className="flex items-center gap-3 pb-2">
                    <h3 className="text-[20px] font-bold leading-[1.4] text-[#1f1f1f] sm:text-2xl">
                      {t(`filters.${group.category}`)}
                    </h3>
                    <span className="inline-flex items-center rounded-full bg-cream px-2.5 py-0.5 font-[family-name:var(--font-body)] text-[13px] font-semibold leading-[1.4] text-[#3f7a22]">
                      {group.items.length}
                    </span>
                  </div>

                  {group.items.map((item, index) => {
                    const open = openId === item.id;
                    const isLast = index === group.items.length - 1;
                    return (
                      <div
                        key={item.id}
                        className={cn(
                          open
                            ? "flex flex-col gap-3 rounded-[24px] bg-cream px-4 py-5 sm:px-7 sm:py-[26px]"
                            : cn(
                                "px-4 py-5 sm:px-7 sm:py-[22px]",
                                !isLast &&
                                  "border-b border-[rgba(34,50,25,0.08)]",
                              ),
                        )}
                      >
                        <button
                          type="button"
                          className="focus-ring flex w-full items-center gap-3 text-start sm:gap-4"
                          aria-expanded={open}
                          onClick={() => setOpenId(open ? null : item.id)}
                        >
                          <span className="min-w-0 flex-1 text-[16px] font-semibold leading-[1.5] text-[#1f1f1f] sm:text-lg">
                            {item.question[locale]}
                          </span>
                          <span
                            className={cn(
                              "flex size-9 shrink-0 items-center justify-center rounded-full",
                              open
                                ? "bg-forest text-white"
                                : "bg-cream text-forest",
                            )}
                            aria-hidden
                          >
                            {open ? <MinusIcon /> : <PlusIcon />}
                          </span>
                        </button>

                        <AnimatePresence initial={false}>
                          {open ? (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{
                                duration: 0.28,
                                ease: [0.22, 1, 0.36, 1],
                              }}
                              className="overflow-hidden"
                            >
                              <p className="pe-12 text-[15px] font-normal leading-[1.8] text-[#373737] sm:pe-[52px] sm:text-[17px]">
                                {item.answer[locale]}
                              </p>
                            </motion.div>
                          ) : null}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </section>
              ))
            )}
          </div>

          <aside className="flex w-full flex-col gap-4 lg:sticky lg:top-28 lg:w-[380px] lg:shrink-0">
            <div className="flex flex-col items-start gap-3 overflow-hidden rounded-[24px] bg-forest p-6 text-white sm:gap-4 sm:rounded-[32px] sm:p-9">
              <div className="flex size-11 items-center justify-center rounded-2xl bg-white/8 sm:size-[52px]">
                <ChatIcon />
              </div>
              <h2 className="text-[22px] font-bold leading-[1.4] sm:text-2xl">
                {t("cta.title")}
              </h2>
              <p className="text-[15px] font-normal leading-[1.6] text-white sm:text-base">
                {t("cta.subtitle")}
              </p>
              <Link
                href="/contact"
                className="focus-ring inline-flex h-[52px] items-center justify-center gap-2.5 rounded-full bg-lime px-7 text-base font-semibold leading-none text-[#1f1f1f]"
              >
                {t("cta.contact")}
                <Image
                  src="/assets/icons/arrow.svg"
                  alt=""
                  width={18}
                  height={18}
                  className="size-[18px] ltr:-scale-x-100"
                />
              </Link>
            </div>

            <div className="overflow-hidden rounded-[24px] bg-cream px-6 py-2">
              <Link
                href="/privacy"
                className="focus-ring flex items-center gap-2 border-b border-[rgba(34,50,25,0.08)] py-4 text-[#1f1f1f]"
              >
                <span className="min-w-0 flex-1 text-base font-medium leading-[1.5]">
                  {tNav("privacy")}
                </span>
                <Image
                  src="/assets/icons/arrow.svg"
                  alt=""
                  width={18}
                  height={18}
                  className="size-[18px] shrink-0 opacity-70 ltr:-scale-x-100"
                />
              </Link>
              <Link
                href="/terms"
                className="focus-ring flex items-center gap-2 py-4 text-[#1f1f1f]"
              >
                <span className="min-w-0 flex-1 text-base font-medium leading-[1.5]">
                  {tNav("terms")}
                </span>
                <Image
                  src="/assets/icons/arrow.svg"
                  alt=""
                  width={18}
                  height={18}
                  className="size-[18px] shrink-0 opacity-70 ltr:-scale-x-100"
                />
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

function SearchIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 22 22"
      fill="none"
      aria-hidden
      className="shrink-0"
    >
      <circle
        cx="10"
        cy="10"
        r="6.5"
        stroke="#4B6D37"
        strokeWidth="2"
      />
      <path
        d="M15 15l4 4"
        stroke="#4B6D37"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
      <path
        d="M9 4v10M4 9h10"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MinusIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
      <path
        d="M4 9h10"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ChatIcon() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      className="text-lime"
    >
      <path
        d="M5 5.5A2.5 2.5 0 0 1 7.5 3h9A2.5 2.5 0 0 1 19 5.5v7A2.5 2.5 0 0 1 16.5 15H11l-4 4v-4H7.5A2.5 2.5 0 0 1 5 12.5v-7z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}
