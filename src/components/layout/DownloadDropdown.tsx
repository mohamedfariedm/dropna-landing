"use client";

import { AnimatePresence, motion } from "motion/react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { findStore, pickUrl } from "@/lib/cms/helpers";
import type { CmsStore } from "@/lib/cms/types";
import { publicEnv } from "@/lib/env";
import { cn } from "@/lib/utils";

export function DownloadDropdown({ stores: cmsStores }: { stores?: CmsStore[] }) {
  const t = useTranslations("common");
  const stores = useTranslations("common.footer.stores");
  const rtl = useLocale() === "ar";
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onPointerDown(e: PointerEvent) {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "focus-ring inline-flex h-14 items-center justify-center gap-2 rounded-full bg-lime px-7 font-[family-name:var(--font-display)] text-base leading-6 font-medium text-[#1f1f1f] transition-colors hover:bg-[#c3e2b1]",
          open && "shadow-[0_0_0_4px_rgba(135,197,93,0.35)]",
        )}
      >
        {rtl ? null : t("nav.download")}
        <motion.span
          aria-hidden
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          className="inline-flex size-4 items-center justify-center"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path
              d="M4 6l4 4 4-4"
              stroke="#1F1F1F"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </motion.span>
        {rtl ? t("nav.download") : null}
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            role="menu"
            dir={rtl ? "rtl" : "ltr"}
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ type: "spring", bounce: 0.2, duration: 0.3 }}
            className={cn(
              "absolute top-[calc(100%+12px)] z-50 flex w-[304px] flex-col gap-0.5 rounded-3xl border border-[rgba(34,50,25,0.08)] bg-white p-2 shadow-[0_2px_3px_rgba(22,35,27,0.08),0_24px_24px_rgba(22,35,27,0.22)]",
              // The menu's own dir is set above, so `end-0` is the left edge in Arabic and the
              // right edge in English: it always opens toward the page, never off-screen.
              "end-0 max-w-[calc(100vw-24px)]",
            )}
          >
            <p className="px-3 pt-2.5 pb-1 text-start font-[family-name:var(--font-display)] text-[12px] leading-[1.5] font-medium text-[#373737]">
              {t("nav.menuCaption")}
            </p>
            <StoreMenuLink
              href={pickUrl(findStore(cmsStores, "app-store")?.url, publicEnv.NEXT_PUBLIC_APP_STORE_URL)}
              title={stores("appStoreName")}
              subtitle={stores("appStorePrefix")}
              icon="apple"
            />
            <StoreMenuLink
              href={pickUrl(findStore(cmsStores, "google-play")?.url, publicEnv.NEXT_PUBLIC_PLAY_STORE_URL)}
              title={stores("playStoreName")}
              subtitle={stores("playStorePrefix")}
              icon="play"
            />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

/**
 * Figma Web/Store Link (22075:8708), Light surface — row px 12 / py 10, radius 16, gap 12.
 * 44px #1f1f1f tile with the 22px white store icon at inline-start, text 12/16 @ lh 1.5,
 * 18px external arrow at inline-end (mirrored in RTL so it points outward).
 */
const MENU_ICON = {
  apple: { src: "/assets/icons/stores/apple-white.svg", width: 16.0434, height: 20.167, className: "" },
  play: { src: "/assets/icons/stores/play-white.svg", width: 18.791, height: 18.791, className: "-scale-y-100" },
} as const;

function StoreMenuLink({
  href,
  title,
  subtitle,
  icon,
}: {
  href: string;
  title: string;
  subtitle: string;
  icon: "apple" | "play";
}) {
  const glyph = MENU_ICON[icon];
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      role="menuitem"
      className="focus-ring flex items-center gap-3 rounded-2xl px-3 py-2.5 transition-colors hover:bg-cream"
    >
      <span className="flex size-11 shrink-0 items-center justify-center overflow-clip rounded-xl bg-[#1f1f1f]">
        <span className="flex size-[22px] items-center justify-center" aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={glyph.src}
            alt=""
            width={glyph.width}
            height={glyph.height}
            className={cn("block max-w-none", glyph.className)}
          />
        </span>
      </span>
      <span className="flex min-w-0 flex-1 flex-col items-start whitespace-nowrap text-start leading-[1.5]">
        <span className="font-[family-name:var(--font-display)] text-[12px] font-normal text-[#373737]">
          {subtitle}
        </span>
        <span className="font-[family-name:var(--font-display)] text-[16px] font-semibold text-[#1f1f1f]">
          {title}
        </span>
      </span>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/assets/icons/stores/arrow-up-right.svg"
        alt=""
        width={18}
        height={18}
        aria-hidden
        className="block size-[18px] shrink-0 rtl:-scale-x-100"
      />
    </a>
  );
}