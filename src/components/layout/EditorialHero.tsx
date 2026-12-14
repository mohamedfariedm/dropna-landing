import { SmartLink } from "@/components/ui/SmartLink";
import { cn } from "@/lib/utils";

type EditorialHeroProps = {
  pageIndex: string;
  title: string;
  subtitle?: string;
  breadcrumbCurrent: string;
  breadcrumbHomeLabel: string;
  meta?: React.ReactNode;
  /** Slot at inline-end (left in RTL), e.g. FAQ search. */
  bottomEnd?: React.ReactNode;
  /** Breadcrumb "home" target (CMS `homeUrl`). */
  homeHref?: string;
};

/**
 * Figma “Page hero — Editorial” shared by FAQ / Contact / Privacy / Terms.
 * Sizes follow the Framer reference: H1 28 / 48 (810+) / 104 (1200+), gaps 20 / 28 / 32.
 * Top row (22220:11733): pageIndex left, breadcrumb right — Current | chevL | Home.
 */
export function EditorialHero({
  pageIndex,
  title,
  subtitle,
  breadcrumbCurrent,
  breadcrumbHomeLabel,
  meta,
  bottomEnd,
  homeHref = "/",
}: EditorialHeroProps) {
  const endSlot = bottomEnd ?? meta;

  return (
    <section className="-mt-[68px] bg-studio pt-[68px] text-cream lg:-mt-[92px] lg:pt-[92px]">
      {/* Pulled under the transparent sticky header (68px phone, 92px lg) so the
          header shows this section's background before any scroll. */}
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 px-5 pb-12 pt-10 sm:px-10 lg:px-20 min-[810px]:gap-7 min-[810px]:pb-14 min-[810px]:pt-16 min-[1200px]:gap-8 min-[1200px]:pb-[72px] min-[1200px]:pt-[88px]">
        {/* Figma Top row: physical LTR — index left, breadcrumb right */}
        <div
          dir="ltr"
          className="flex flex-wrap items-center justify-between gap-3"
        >
          <p className="font-[family-name:var(--font-body)] text-[15px] font-normal leading-none text-white">
            {pageIndex}
          </p>
          <nav
            className="flex items-center gap-2 text-[14px] leading-none"
            aria-label="Breadcrumb"
          >
            <span className="font-medium text-[#c3e2b1]">
              {breadcrumbCurrent}
            </span>
            <ChevronIcon />
            <SmartLink
              href={homeHref || "/"}
              className="font-normal text-white transition hover:text-white/80"
            >
              {breadcrumbHomeLabel}
            </SmartLink>
          </nav>
        </div>

        <span
          className="ml-auto h-1.5 w-16 shrink-0 rounded-[3px] bg-lime"
          aria-hidden
        />

        <h1 className="w-full text-[28px] font-bold leading-[1.25] tracking-[-0.02em] text-white min-[810px]:text-[48px] min-[1200px]:text-[104px] min-[1200px]:leading-[1.18]">
          {title}
        </h1>

        <div className="h-px w-full bg-white/14" />

        {(subtitle || endSlot) && (
          <div
            className={cn(
              "flex flex-col gap-4 min-[1200px]:flex-row min-[1200px]:justify-between",
              bottomEnd ? "gap-6 min-[1200px]:items-center" : "min-[1200px]:items-start",
            )}
          >
            {subtitle ? (
              <p
                className={cn(
                  "text-[15px] leading-[1.6] text-white/80 min-[810px]:text-lg min-[1200px]:max-w-[600px] min-[1200px]:text-xl",
                  !bottomEnd && "order-2 min-[1200px]:order-none",
                )}
              >
                {subtitle}
              </p>
            ) : (
              <div />
            )}
            {endSlot ? (
              <div
                dir={bottomEnd ? undefined : "ltr"}
                className={
                  bottomEnd
                    ? "w-full shrink-0 min-[1200px]:max-w-[600px]"
                    : // Meta lines share one physical left edge in both languages; each line keeps its own
                      // text direction (dir="auto" on the line) so Arabic and Latin both read correctly.
                      "flex flex-col items-start gap-[7px] text-left font-[family-name:var(--font-display)] text-[14px] leading-[1.6] text-white"
                }
              >
                {endSlot}
              </div>
            ) : null}
          </div>
        )}
      </div>
    </section>
  );
}

/** Figma Icon/chevL — points left, opacity 50%. */
function ChevronIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden
      className="shrink-0 opacity-50"
    >
      <path
        d="M10 3.5 5.5 8 10 12.5"
        stroke="white"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
