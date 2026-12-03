import type { CmsPage, CmsSection, CmsStore } from "./types";

/** First section of a given type, or `undefined` (hidden / missing in the CMS). */
export function findSection<T>(page: CmsPage | null | undefined, type: string): T | undefined {
  return page?.sections.find((section) => section.type === type)?.content as T | undefined;
}

export function findSections<T>(page: CmsPage | null | undefined, type: string) {
  return (page?.sections.filter((section) => section.type === type) ?? []) as CmsSection<
    string,
    T
  >[];
}

/** CMS text when it is non-empty, otherwise the bundled fallback. */
export function pick(value: string | undefined | null, fallback: string): string {
  return typeof value === "string" && value.trim() !== "" ? value : fallback;
}

/** Non-empty link from the CMS, else the fallback ("" means "no link" in the CMS). */
export function pickUrl(value: string | undefined | null, fallback: string): string {
  return typeof value === "string" && value.trim() !== "" ? value.trim() : fallback;
}

/**
 * The design sets some headings on two lines. The CMS sends one string, so we
 * split on an explicit line break first, then after the first comma / full stop,
 * and otherwise at the word boundary closest to the middle.
 */
export function splitTitle(text: string): [string, string] | [string] {
  const byBreak = text.split(/\r?\n/).map((part) => part.trim()).filter(Boolean);
  if (byBreak.length >= 2) return [byBreak[0]!, byBreak.slice(1).join(" ")];
  const match = text.match(/^(.+?[,،.])\s+(.+)$/);
  if (match) return [match[1]!, match[2]!];
  const words = text.trim().split(/\s+/);
  if (words.length < 2) return [text];
  let best = 1;
  for (let i = 1; i < words.length; i += 1) {
    const left = words.slice(0, i).join(" ").length;
    const bestLeft = words.slice(0, best).join(" ").length;
    if (Math.abs(left * 2 - text.length) < Math.abs(bestLeft * 2 - text.length)) best = i;
  }
  return [words.slice(0, best).join(" "), words.slice(best).join(" ")];
}

export function findStore(stores: CmsStore[] | undefined, kind: "app-store" | "google-play") {
  return stores?.find((store) => store.store === kind);
}

/** `/contact`-style paths go through the localized router; anything else is a plain anchor. */
export function isInternalPath(href: string) {
  return href.startsWith("/") && !href.startsWith("//");
}
