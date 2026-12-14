"use client";

import Image from "next/image";
import { useLocale } from "next-intl";
import { Fragment, useEffect, useState, type ReactNode } from "react";
import { EditorialHero } from "@/components/layout/EditorialHero";
import { SmartLink } from "@/components/ui/SmartLink";
import type { PolicyBlock } from "@/lib/cms/types";
import { cn } from "@/lib/utils";

/** Everything the legal layout needs, already in the page language. */
export type LegalView = {
  counter: string;
  title: string;
  subtitle: string;
  breadcrumbHome: string;
  breadcrumbCurrent: string;
  homeUrl: string;
  meta: string[];
  tocTitle: string;
  highlights: { title: string; subtitle: string; items: string[] } | null;
  sections: { id: string; number: string; title: string; blocks: PolicyBlock[] }[];
  cta: { title: string; text: string; buttonLabel: string; buttonUrl: string } | null;
};

const bodyText =
  "text-[15px] leading-[1.85] text-[#373737] min-[810px]:text-base min-[1200px]:text-lg";
const bulletText =
  "flex gap-3.5 text-[15px] leading-[1.8] text-[#373737] min-[810px]:text-base min-[1200px]:text-lg";

/** Turns e-mail addresses inside CMS text into mailto links (design: underlined lime). */
function withEmailLinks(text: string): ReactNode {
  const parts = text.split(/([\w.+-]+@[\w-]+(?:\.[\w-]+)+)/g);
  if (parts.length === 1) return text;
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <a
        key={i}
        href={`mailto:${part}`}
        className="underline decoration-lime/50 underline-offset-4"
      >
        {part}
      </a>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

function Bullet() {
  return <span className="mt-[11px] size-2 shrink-0 rounded-full bg-lime" />;
}

function Block({ block }: { block: PolicyBlock }) {
  switch (block.kind) {
    case "paragraph":
      return block.text ? (
        <p className={cn("whitespace-pre-line", bodyText)}>{block.text}</p>
      ) : null;
    case "list":
      return block.items?.length ? (
        <ul className={cn("space-y-2.5", block.boxed && "rounded-[20px] bg-cream px-7 py-6")}>
          {block.items.map((item, idx) => (
            <li key={idx} className={bulletText}>
              <Bullet />
              <span>{item.text}</span>
            </li>
          ))}
        </ul>
      ) : null;
    case "definition-list":
      return block.items?.length ? (
        <ul className="space-y-2.5">
          {block.items.map((item, idx) => (
            <li key={idx} className={bulletText}>
              <Bullet />
              <span>
                {item.lead ? (
                  <strong className="font-semibold text-[#1f1f1f]">{item.lead}</strong>
                ) : null}
                {item.lead && item.text ? " " : null}
                {item.text}
              </span>
            </li>
          ))}
        </ul>
      ) : null;
    case "cards":
      return block.items?.length ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {block.items.map((item, idx) => (
            <div
              key={idx}
              className={cn(
                "flex flex-col gap-1 rounded-[20px] px-5 py-[18px] text-start",
                item.highlighted ? "bg-forest text-white" : "bg-cream text-[#1f1f1f]",
              )}
            >
              <p className="text-base font-semibold leading-[1.5]">{item.title}</p>
              <p
                className={cn(
                  "text-[14px] leading-[1.6]",
                  item.highlighted ? "text-white/85" : "text-[#373737]",
                )}
              >
                {item.text}
              </p>
            </div>
          ))}
        </div>
      ) : null;
    default:
      // Unknown block kinds added later in the CMS are skipped.
      return null;
  }
}

export function LegalPage({ view }: { view: LegalView }) {
  const locale = useLocale();
  const [tocOpen, setTocOpen] = useState(false);
  const [activeId, setActiveId] = useState(view.sections[0]?.id ?? "");

  useEffect(() => {
    const sections = view.sections
      .map((section) => document.getElementById(section.id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) =>
              (a.target as HTMLElement).offsetTop -
              (b.target as HTMLElement).offsetTop,
          );
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-20% 0px -55% 0px",
        threshold: [0, 0.25, 0.5, 1],
      },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [view.sections]);

  return (
    <div className="bg-white" data-footer-bg="white">
      <EditorialHero
        pageIndex={view.counter}
        title={view.title}
        subtitle={view.subtitle}
        breadcrumbHomeLabel={view.breadcrumbHome}
        breadcrumbCurrent={view.breadcrumbCurrent}
        homeHref={view.homeUrl}
        meta={
          view.meta.length ? (
            <>
              {view.meta.map((line) => (
                <p key={line} dir="auto">{line}</p>
              ))}
            </>
          ) : undefined
        }
      />

      <div className="mx-auto w-full max-w-[1440px] px-5 pb-16 pt-8 sm:px-10 sm:pb-[144px] sm:pt-24 lg:px-20">
        {/* Mobile TOC */}
        <div className="mb-6 lg:hidden">
          <button
            type="button"
            onClick={() => setTocOpen((v) => !v)}
            className="focus-ring flex w-full items-center gap-3 rounded-[20px] bg-cream px-4 py-3.5 text-start"
            aria-expanded={tocOpen}
          >
            <ChevronDown open={tocOpen} />
            <span className="min-w-0 flex-1">
              <span className="block text-sm text-[#373737]">
                {view.tocTitle} · {view.sections.length}{" "}
                {locale === "ar" ? "أقسام" : "sections"}
              </span>
              <span className="block truncate text-base font-medium text-[#1f1f1f]">
                {view.sections.find((s) => s.id === activeId)?.title ??
                  view.sections[0]?.title}
              </span>
            </span>
          </button>
          {tocOpen ? (
            <nav className="mt-2 rounded-[20px] bg-cream p-3">
              {view.sections.map((section) => (
                <TocLink
                  key={section.id}
                  href={`#${section.id}`}
                  number={section.number}
                  title={section.title}
                  active={activeId === section.id}
                  onClick={() => setTocOpen(false)}
                />
              ))}
            </nav>
          ) : null}
        </div>

        <div className="flex flex-col gap-12 lg:flex-row lg:items-start lg:gap-24 rtl:lg:flex-row-reverse">
          <div className="min-w-0 flex-1 space-y-14 lg:max-w-[864px]">
            {view.highlights ? (
              <div className="flex flex-col gap-6 rounded-[32px] bg-forest p-6 text-white sm:gap-6 sm:p-10">
                <div className="text-start">
                  <h2 className="text-[20px] font-bold leading-[1.4] min-[810px]:text-[22px] min-[1200px]:text-2xl">
                    {view.highlights.title}
                  </h2>
                  <p className="mt-1 text-[14px] leading-[1.5] text-white/90">
                    {view.highlights.subtitle}
                  </p>
                </div>
                <ul className="grid gap-4 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-[18px]">
                  {view.highlights.items.map((text, idx) => (
                    <li key={idx} className="flex gap-3">
                      <span className="mt-0.5 flex size-[26px] shrink-0 items-center justify-center rounded-full bg-lime">
                        <Image
                          src="/assets/icons/check.svg"
                          alt=""
                          width={14}
                          height={14}
                          className="size-3.5"
                        />
                      </span>
                      <span className="text-[15px] font-medium leading-[1.65] text-white min-[810px]:text-base min-[1200px]:text-lg">
                        {text}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="flex flex-col gap-14">
              {view.sections.map((section, index) => (
                <div key={section.id} className="contents">
                  {index > 0 ? (
                    <div
                      className="h-px w-full bg-[rgba(34,50,25,0.08)]"
                      aria-hidden
                    />
                  ) : null}
                  <article id={section.id} className="scroll-mt-32 space-y-4">
                    <div className="flex flex-wrap items-center gap-3.5">
                      <span className="rounded-[10px] bg-cream px-2.5 py-1 font-[family-name:var(--font-body)] text-sm font-semibold leading-[1.4] text-[#3F7A22]">
                        {section.number}
                      </span>
                      <h2 className="text-[20px] font-bold leading-[1.4] text-[#1f1f1f] min-[810px]:text-[22px] min-[1200px]:text-2xl">
                        {section.title}
                      </h2>
                    </div>

                    {section.blocks.map((block, idx) => (
                      <Block key={idx} block={block} />
                    ))}
                  </article>
                </div>
              ))}
            </div>

            {view.cta ? (
              <div className="flex flex-col-reverse items-stretch justify-between gap-6 rounded-[28px] bg-cream px-8 py-8 sm:flex-row sm:items-center sm:px-9 sm:py-8">
                <div className="text-start sm:text-start">
                  <h2 className="text-[22px] font-bold leading-[1.4] text-[#1f1f1f]">
                    {view.cta.title}
                  </h2>
                  <p className="mt-1 text-base leading-[1.5] text-[#373737]">
                    {withEmailLinks(view.cta.text)}
                  </p>
                </div>
                {view.cta.buttonLabel && view.cta.buttonUrl ? (
                  <SmartLink
                    href={view.cta.buttonUrl}
                    className="focus-ring inline-flex h-[52px] shrink-0 items-center justify-center gap-2.5 rounded-full bg-forest px-7 text-base font-semibold text-white transition hover:bg-forest-mid"
                  >
                    <span>{view.cta.buttonLabel}</span>
                    <Image
                      src="/assets/icons/arrow.svg"
                      alt=""
                      width={18}
                      height={18}
                      className="size-[18px] brightness-0 invert ltr:rotate-180"
                    />
                  </SmartLink>
                ) : null}
              </div>
            ) : null}
          </div>

          <aside className="hidden w-full shrink-0 lg:sticky lg:top-32 lg:block lg:w-[320px] lg:self-start">
            <div className="rounded-3xl bg-cream p-3">
              <p className="px-3.5 pb-2 pt-2.5 text-sm font-semibold leading-[1.4] text-[#373737]">
                {view.tocTitle}
              </p>
              <nav className="flex flex-col gap-0.5">
                {view.sections.map((section) => (
                  <TocLink
                    key={section.id}
                    href={`#${section.id}`}
                    number={section.number}
                    title={section.title}
                    active={activeId === section.id}
                  />
                ))}
              </nav>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

function TocLink({
  href,
  number,
  title,
  active,
  onClick,
}: {
  href: string;
  number: string;
  title: string;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <a
      href={href}
      onClick={onClick}
      className={cn(
        "focus-ring relative flex items-center gap-3 rounded-xl px-3.5 py-[9px] transition",
        active
          ? "bg-white text-[#1f1f1f]"
          : "text-[#373737] hover:bg-white/70",
      )}
    >
      {active ? (
        <span
          className="absolute start-2 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-[2px] bg-lime"
          aria-hidden
        />
      ) : null}
      <span
        className={cn(
          "shrink-0 font-[family-name:var(--font-body)] text-[13px] leading-[1.5]",
          active ? "text-[#3F7A22]" : "text-[#373737]/50",
        )}
      >
        {number}
      </span>
      <span
        className={cn(
          "min-w-0 flex-1 text-start text-[15px] leading-[1.5]",
          active ? "font-semibold" : "font-normal",
        )}
      >
        {title}
      </span>
    </a>
  );
}

function ChevronDown({ open }: { open: boolean }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden
      className={cn(
        "shrink-0 text-[#1f1f1f] transition",
        open && "rotate-180",
      )}
    >
      <path
        d="M5 7.5 10 12.5 15 7.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
