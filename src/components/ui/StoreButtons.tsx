import { Inter } from "next/font/google";
import { useTranslations } from "next-intl";
import { findStore, pick, pickUrl } from "@/lib/cms/helpers";
import type { CmsStore } from "@/lib/cms/types";
import { publicEnv } from "@/lib/env";
import { cn } from "@/lib/utils";

/** Figma Web/Store Badge (21692:3618) sets the store name in Inter Bold. */
const inter = Inter({ subsets: ["latin"], weight: ["700"], display: "swap" });

export type StoreKind = "apple" | "play";

type StoreMessages = "common.stores" | "common.footer.stores";

/**
 * Figma icon slots inside a 28×28 "Store Icon" frame:
 * apple 20.42×25.67 (inset 4.17% / 13.54%), play 23.92×23.92 (inset 7.29%,
 * rendered with -rotate-180 + -scale-x-100 = vertical flip).
 */
const BADGE_ICON = {
  apple: { src: "/assets/icons/stores/apple.svg", width: 20.4192, height: 25.667, className: "" },
  play: { src: "/assets/icons/stores/play.svg", width: 23.916, height: 23.916, className: "-scale-y-100" },
} as const;

export function storeHref(kind: StoreKind) {
  return (
    (kind === "apple"
      ? publicEnv.NEXT_PUBLIC_APP_STORE_URL
      : publicEnv.NEXT_PUBLIC_PLAY_STORE_URL) || "#"
  );
}

type StoreBadgeProps = {
  kind: StoreKind;
  messages?: StoreMessages;
  className?: string;
  /** CMS store entry: its url, icon and label win over the bundled defaults. */
  store?: CmsStore;
};

/**
 * Figma Web/Store Badge — white, h 56, min-w 170, radius 14, px 18, gap 10.
 * Icon sits at inline-start (right in AR, left in EN); text 11/18 @ lh 1.2, #1f1f1f.
 */
export function StoreBadge({ kind, messages = "common.stores", className, store }: StoreBadgeProps) {
  const t = useTranslations(messages);
  const icon = BADGE_ICON[kind];
  const isApple = kind === "apple";
  const href = pickUrl(store?.url, storeHref(kind));

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "focus-ring inline-flex h-14 min-w-[170px] shrink-0 items-center gap-2.5 rounded-[14px] bg-white px-[18px] text-[#1f1f1f]",
        "transition duration-[250ms] ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-[3px]",
        className,
      )}
    >
      <span className="flex size-7 shrink-0 items-center justify-center" aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={pick(store?.icon, icon.src)}
          alt=""
          width={icon.width}
          height={icon.height}
          className={cn("block max-w-none", !store?.icon && icon.className)}
        />
      </span>
      <span className="flex flex-col items-start whitespace-nowrap text-start leading-[1.2]">
        <span className="font-[family-name:var(--font-display)] text-[11px] font-normal">
          {t(isApple ? "appStorePrefix" : "playStorePrefix")}
        </span>
        <span className={cn(inter.className, "text-[18px] font-bold")}>
          {pick(store?.label, t(isApple ? "appStoreName" : "playStoreName"))}
        </span>
      </span>
    </a>
  );
}

type StoreButtonsProps = {
  className?: string;
  /** row = home download CTA (Figma 21746:126215), column = footer (22127:9952) */
  layout?: "row" | "column";
  messages?: StoreMessages;
  /** CMS `stores[]` (app-download / footer sections). */
  stores?: CmsStore[];
};

export function StoreButtons({ className, layout = "row", messages, stores }: StoreButtonsProps) {
  return (
    <div
      className={cn(
        "flex",
        layout === "row" ? "flex-wrap items-center justify-center gap-4" : "flex-col items-start gap-3",
        className,
      )}
    >
      <StoreBadge kind="apple" messages={messages} store={findStore(stores, "app-store")} />
      <StoreBadge kind="play" messages={messages} store={findStore(stores, "google-play")} />
    </div>
  );
}