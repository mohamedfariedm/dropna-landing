"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { Logo } from "@/components/brand/Logo";
import { DownloadDropdown } from "@/components/layout/DownloadDropdown";
import { MobileNav } from "@/components/layout/MobileNav";
import { Link, usePathname } from "@/i18n/navigation";
import type { CmsStore } from "@/lib/cms/types";
import { cn } from "@/lib/utils";

function subscribeScroll(cb: () => void) {
  window.addEventListener("scroll", cb, { passive: true });
  return () => window.removeEventListener("scroll", cb);
}

const navItems = [
  { href: "/#home", key: "home" as const, id: "home" },
  { href: "/#app", key: "app" as const, id: "app" },
  { href: "/#services", key: "services" as const, id: "services" },
  { href: "/#classes", key: "classes" as const, id: "classes" },
  { href: "/#features", key: "features" as const, id: "features" },
  { href: "/contact", key: "contact" as const, id: null },
];

export function Header({ stores }: { stores?: CmsStore[] }) {
  const t = useTranslations("common.nav");
  const locale = useLocale();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const closeMenu = useCallback(() => setOpen(false), []);
  const [activeId, setActiveId] = useState("home");
  const isScrolled = useSyncExternalStore(
    subscribeScroll,
    () => window.scrollY > 48,
    () => false,
  );

  useEffect(() => {
    if (pathname !== "/") return;
    const ids = ["home", "app", "services", "classes", "features", "download"];
    const observers: IntersectionObserver[] = [];
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry?.isIntersecting) setActiveId(id);
        },
        { rootMargin: "-35% 0px -50% 0px", threshold: 0.01 },
      );
      observer.observe(el);
      observers.push(observer);
    });
    return () => observers.forEach((o) => o.disconnect());
  }, [pathname]);

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-40 transition-[padding] duration-300",
          // Below lg the header stays 68px tall in both states, so content never jumps.
          isScrolled ? "py-1 lg:py-3" : "lg:pt-3",
        )}
      >
        <div
          className={cn(
            "mx-auto w-full",
            // Figma: bar is 1280. Scrolled frame adds 80px inset inside 1440.
            isScrolled
              ? "max-w-[1440px] px-3 sm:px-6 lg:px-20"
              : "max-w-[1280px] px-0 sm:px-4 lg:px-0",
          )}
        >
          {/* Figma: Logo | Auto | Links (gap 40) | Auto | Actions (gap 24), pad 24 */}
          <div
            className={cn(
              // Figma "Header — Phone" (22129:10337): 68px bar, 20px side padding below lg.
              "grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center rounded-[20px] px-5 transition-all duration-300 lg:h-20 lg:px-6",
              isScrolled ? "h-[60px] rounded-[18px] px-4" : "h-[68px]",
              isScrolled
                ? "bg-white shadow-[0_12px_32px_rgba(15,30,10,0.14),0_2px_6px_rgba(15,30,10,0.08)]"
                : "bg-transparent shadow-none",
            )}
          >
            <Link
              href="/"
              className={cn(
                "focus-ring shrink-0 justify-self-start rounded-full",
                !isScrolled && "lg:px-4 lg:py-2.5",
              )}
            >
              <Logo
                variant={isScrolled ? "color" : "white"}
                className="h-[21px] w-[112px] lg:h-7 lg:w-[150px]"
              />
            </Link>

            <nav className="hidden min-w-0 items-center justify-center gap-10 justify-self-stretch lg:flex">
              {navItems.map((item) => {
                const active =
                  item.id != null
                    ? pathname === "/" && activeId === item.id
                    : pathname.startsWith("/contact");
                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    className={cn(
                      "focus-ring whitespace-nowrap text-base leading-[1.5] transition-[color,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:opacity-65",
                      isScrolled
                        ? active
                          ? "font-bold text-app"
                          : "font-medium text-[#1f1f1f]"
                        : active
                          ? "font-bold text-lime"
                          : "font-medium text-white",
                    )}
                  >
                    {t(item.key)}
                  </Link>
                );
              })}
            </nav>

            <div className="flex shrink-0 items-center justify-self-end gap-2 lg:gap-6">
              <Link
                href={pathname}
                locale={locale === "ar" ? "en" : "ar"}
                className={cn(
                  "focus-ring hidden whitespace-nowrap text-base font-medium leading-[1.5] transition-[color,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:opacity-65 lg:inline-flex",
                  isScrolled ? "text-[#1f1f1f]" : "text-white",
                )}
              >
                {t("language")}
              </Link>
              <div className="hidden lg:block">
                <DownloadDropdown stores={stores} />
              </div>
              {/* Figma Download pill: lime, h40, px16, 14px semibold */}
              <Link
                href="/#download"
                className="focus-ring inline-flex h-10 items-center justify-center whitespace-nowrap rounded-full bg-lime px-4 text-[14px] font-semibold leading-none text-[#1f1f1f] transition-colors hover:bg-[#c3e2b1] lg:hidden"
              >
                {t("download")}
              </Link>
              {/* Figma Icon tile: 44px round, white, 22px menu icon */}
              <button
                type="button"
                className={cn(
                  "focus-ring flex size-11 shrink-0 items-center justify-center rounded-full transition-colors lg:hidden",
                  isScrolled ? "bg-cream" : "bg-white",
                )}
                aria-label={t("menu")}
                aria-expanded={open}
                aria-controls="mobile-menu"
                onClick={() => setOpen(true)}
              >
                <span className="flex size-[22px] items-center justify-center" aria-hidden>
                  <Image
                    src="/assets/icons/menu.svg"
                    alt=""
                    width={17}
                    height={11}
                    className="block h-[11.17px] w-[16.67px] max-w-none"
                  />
                </span>
              </button>
            </div>
          </div>
        </div>
      </header>
      <MobileNav
        open={open}
        onClose={closeMenu}
        activeId={activeId}
        stores={stores}
      />
    </>
  );
}
