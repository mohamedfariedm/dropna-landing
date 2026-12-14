"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { Logo } from "@/components/brand/Logo";
import { Link, usePathname } from "@/i18n/navigation";
import { findStore, pickUrl } from "@/lib/cms/helpers";
import type { CmsStore } from "@/lib/cms/types";
import { publicEnv } from "@/lib/env";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", key: "home" as const, id: "home" },
  { href: "/#app", key: "app" as const, id: "app" },
  { href: "/#services", key: "services" as const, id: "services" },
  { href: "/#classes", key: "classes" as const, id: "classes" },
  { href: "/#features", key: "features" as const, id: "features" },
  { href: "/contact", key: "contact" as const, id: null },
  { href: "/faq", key: "faq" as const, id: null },
];

type MobileNavProps = {
  open: boolean;
  onClose: () => void;
  /** Section currently in view on the home page (from Header). */
  activeId?: string;
  /** Store links from the CMS global footer. */
  stores?: CmsStore[];
};

const EASE = [0.22, 1, 0.36, 1] as const;

export function MobileNav({ open, onClose, activeId, stores: cmsStores }: MobileNavProps) {
  const t = useTranslations("common.nav");
  const stores = useTranslations("common.footer.stores");
  const locale = useLocale();
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const closeRef = useRef<HTMLButtonElement>(null);

  // Lock page scroll while the menu is open, and restore it on close.
  useEffect(() => {
    if (!open) return;
    // position:fixed lock also holds on iOS Safari, where overflow:hidden alone leaks.
    const html = document.documentElement;
    const body = document.body;
    const scrollY = window.scrollY;
    const scrollbar = window.innerWidth - html.clientWidth;
    const prev = {
      bodyPosition: body.style.position,
      bodyTop: body.style.top,
      bodyWidth: body.style.width,
      bodyPadding: body.style.paddingRight,
      overscroll: html.style.overscrollBehavior,
    };
    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.width = "100%";
    html.style.overscrollBehavior = "none";
    if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeRef.current?.focus({ preventScroll: true });

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    const desktop = window.matchMedia("(min-width: 1024px)");
    function onDesktop(e: MediaQueryListEvent) {
      if (e.matches) onClose();
    }
    document.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onDesktop);

    return () => {
      body.style.position = prev.bodyPosition;
      body.style.top = prev.bodyTop;
      body.style.width = prev.bodyWidth;
      body.style.paddingRight = prev.bodyPadding;
      html.style.overscrollBehavior = prev.overscroll;
      // Jump back instantly (globals.css sets smooth scrolling on html).
      const behavior = html.style.scrollBehavior;
      html.style.scrollBehavior = "auto";
      window.scrollTo(0, scrollY);
      html.style.scrollBehavior = behavior;
      document.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onDesktop);
      previouslyFocused?.focus?.({ preventScroll: true });
    };
  }, [open, onClose]);

  function isActive(link: (typeof links)[number]) {
    if (link.id) return pathname === "/" && (activeId ?? "home") === link.id;
    return pathname.startsWith(link.href);
  }

  /** On the home page, close first so the scroll lock is released, then scroll. */
  function handleNavigate(e: React.MouseEvent, href: string) {
    const [path, hash] = href.split("#");
    if (pathname === "/" && (path === "/" || path === "")) {
      e.preventDefault();
      onClose();
      window.setTimeout(() => {
        const target = hash ? document.getElementById(hash) : null;
        if (target) {
          target.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
          window.history.replaceState(null, "", `#${hash}`);
        } else {
          window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
        }
      }, 80);
      return;
    }
    onClose();
  }

  const item = (delay: number) =>
    reduce
      ? { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.2 } }
      : {
          initial: { opacity: 0, y: 24 },
          animate: { opacity: 1, y: 0 },
          transition: { delay, duration: 0.5, ease: EASE },
        };

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label={t("menu")}
          className="fixed inset-0 z-50 flex h-[100dvh] flex-col overflow-hidden bg-forest text-white lg:hidden"
          initial={reduce ? { opacity: 0 } : { clipPath: "inset(0 0 100% 0 round 0 0 32px 32px)" }}
          animate={reduce ? { opacity: 1 } : { clipPath: "inset(0 0 0% 0 round 0 0 0px 0px)" }}
          exit={reduce ? { opacity: 0 } : { clipPath: "inset(0 0 100% 0 round 0 0 32px 32px)" }}
          transition={{ duration: reduce ? 0.2 : 0.55, ease: EASE }}
        >
          {/* Soft lime glow for depth */}
          <div
            aria-hidden
            className="pointer-events-none absolute -end-24 -top-24 size-72 rounded-full bg-lime/15 blur-3xl"
          />

          {/* Top bar mirrors the phone header: logo | language + close */}
          <div className="relative flex h-[68px] shrink-0 items-center justify-between px-5 sm:px-8">
            <Link href="/" onClick={(e) => handleNavigate(e, "/")} className="focus-ring rounded-full">
              <Logo variant="white" className="h-[21px] w-[112px]" />
            </Link>
            <div className="flex items-center gap-2">
              <Link
                href={pathname}
                locale={locale === "ar" ? "en" : "ar"}
                onClick={onClose}
                className="focus-ring inline-flex h-10 items-center rounded-full border border-white/15 px-4 text-[14px] font-medium leading-none text-white transition-colors hover:bg-white/10"
              >
                {t("language")}
              </Link>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label={t("close")}
                className="focus-ring flex size-11 items-center justify-center rounded-full bg-white text-[#223219] transition-transform active:scale-95"
              >
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
                  <path d="M4 4l10 10M14 4 4 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </button>
            </div>
          </div>

          <nav className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-6 pt-4 sm:px-8">
            <ul className="flex flex-col">
              {links.map((link, index) => {
                const active = isActive(link);
                return (
                  <motion.li key={link.key} {...item(0.15 + index * 0.05)}>
                    <Link
                      href={link.href}
                      onClick={(e) => handleNavigate(e, link.href)}
                      aria-current={active ? "page" : undefined}
                      className="focus-ring group flex items-center gap-4 border-b border-white/10 py-4"
                    >
                      <span
                        className={cn(
                          "w-6 shrink-0 font-[family-name:var(--font-body)] text-[13px] leading-none",
                          active ? "text-lime" : "text-white/40",
                        )}
                      >
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span
                        className={cn(
                          "min-w-0 flex-1 text-[26px] font-bold leading-[1.3] transition-colors sm:text-[30px]",
                          active ? "text-lime" : "text-white group-hover:text-lime",
                        )}
                      >
                        {t(link.key)}
                      </span>
                      <span
                        className={cn(
                          "flex size-9 shrink-0 items-center justify-center rounded-full transition-colors",
                          active ? "bg-lime text-[#1f1f1f]" : "bg-white/8 text-white group-hover:bg-lime group-hover:text-[#1f1f1f]",
                        )}
                        aria-hidden
                      >
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="ltr:-scale-x-100">
                          <path d="M10 3.5 5.5 8 10 12.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </span>
                    </Link>
                  </motion.li>
                );
              })}
            </ul>
          </nav>

          {/* Download from the stores */}
          <motion.div
            {...item(0.5)}
            className="relative shrink-0 border-t border-white/10 px-5 pb-[max(20px,env(safe-area-inset-bottom))] pt-4 sm:px-8"
          >
            <p className="pb-3 text-start text-[13px] font-medium leading-[1.5] text-white/60">
              {t("menuCaption")}
            </p>
            <div className="grid grid-cols-2 gap-2">
              <StoreButton
                href={pickUrl(findStore(cmsStores, "app-store")?.url, publicEnv.NEXT_PUBLIC_APP_STORE_URL)}
                prefix={stores("appStorePrefix")}
                name={stores("appStoreName")}
                icon="/assets/icons/stores/apple-white.svg"
                w={16.0434}
                h={20.167}
              />
              <StoreButton
                href={pickUrl(findStore(cmsStores, "google-play")?.url, publicEnv.NEXT_PUBLIC_PLAY_STORE_URL)}
                prefix={stores("playStorePrefix")}
                name={stores("playStoreName")}
                icon="/assets/icons/stores/play-white.svg"
                w={18.791}
                h={18.791}
                flip
              />
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

function StoreButton({
  href,
  prefix,
  name,
  icon,
  w,
  h,
  flip,
}: {
  href: string;
  prefix: string;
  name: string;
  icon: string;
  w: number;
  h: number;
  flip?: boolean;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="focus-ring flex min-w-0 items-center gap-2.5 rounded-2xl bg-white/8 px-3 py-2.5 transition-colors hover:bg-white/12"
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#1f1f1f]" aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={icon} alt="" width={w} height={h} className={cn("block max-w-none", flip && "-scale-y-100")} />
      </span>
      <span className="flex min-w-0 flex-col items-start leading-[1.35]">
        <span className="truncate text-[11px] text-white/60">{prefix}</span>
        <span className="truncate text-[14px] font-semibold text-white">{name}</span>
      </span>
    </a>
  );
}