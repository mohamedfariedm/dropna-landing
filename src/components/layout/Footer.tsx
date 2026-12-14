import { getLocale, getTranslations } from "next-intl/server";
import { Logo } from "@/components/brand/Logo";
import { SmartLink } from "@/components/ui/SmartLink";
import { StoreButtons } from "@/components/ui/StoreButtons";
import { getCmsPage } from "@/lib/cms/api";
import { findSection, pick, pickUrl } from "@/lib/cms/helpers";
import type { CmsLocale, FooterContent } from "@/lib/cms/types";
import { publicEnv } from "@/lib/env";

const footerLink =
  "focus-ring text-base leading-[1.6] font-normal text-white transition-colors duration-200 ease-[cubic-bezier(0.44,0,0.56,1)] hover:text-lime";

const columnTitle = "text-sm leading-[1.6] font-normal text-white/50";

type Column = { title: string; links: { label: string; url: string }[] };

export async function Footer() {
  const t = await getTranslations("common");
  const locale = (await getLocale()) as CmsLocale;
  const year = new Date().getFullYear();
  const footer = findSection<FooterContent>(await getCmsPage("global", locale), "footer");

  /* Bundled columns: used when the CMS is down, and as the link for any CMS link left empty. */
  const fallbackColumns: Column[] = [
    {
      title: t("footer.brandNav"),
      links: [
        { label: t("nav.home"), url: "/#home" },
        { label: t("nav.services"), url: "/#services" },
        { label: t("nav.classes"), url: "/#classes" },
        { label: t("nav.features"), url: "/#features" },
      ],
    },
    {
      title: t("footer.help"),
      links: [
        { label: t("nav.contact"), url: "/contact" },
        { label: t("nav.faq"), url: "/faq" },
      ],
    },
    {
      title: t("footer.legal"),
      links: [
        { label: t("nav.privacy"), url: "/privacy" },
        { label: t("nav.terms"), url: "/terms" },
        ...(locale === "en" ? [{ label: t("nav.cookies"), url: "/privacy" }] : []),
      ],
    },
  ];

  const columns: Column[] = footer?.columns?.length
    ? footer.columns.map((column, ci) => ({
        title: pick(column.title, fallbackColumns[ci]?.title ?? ""),
        links: (column.links ?? [])
          .map((link, li) => ({
            label: pick(link.label, fallbackColumns[ci]?.links[li]?.label ?? ""),
            url: pickUrl(link.url, fallbackColumns[ci]?.links[li]?.url ?? ""),
          }))
          .filter((link) => link.label),
      }))
    : fallbackColumns;

  const email = pick(footer?.email, publicEnv.NEXT_PUBLIC_SUPPORT_EMAIL);
  const handle = pick(footer?.handle, publicEnv.NEXT_PUBLIC_SOCIAL_HANDLE);
  /* Design line ("CR No.: ——————   ·   VAT No.: ——————") until the CMS has both numbers. */
  const legalLine =
    footer?.crNumber?.trim() || footer?.vatNumber?.trim()
      ? `${pick(footer.crLabel, locale === "ar" ? "السجل التجاري" : "CR No.")}: ${pick(footer.crNumber, "——————")}   ·   ${pick(footer.vatLabel, locale === "ar" ? "الرقم الضريبي" : "VAT No.")}: ${pick(footer.vatNumber, "——————")}`
      : t("footer.cr");

  return (
    <div className="footer-backdrop">
    <footer className="rounded-t-[40px] bg-[#1f1f1f] px-5 pt-16 pb-10 text-white min-[1200px]:px-20 min-[1200px]:pt-20">
      <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-10">
        <div className="flex flex-col gap-10 min-[1200px]:flex-row min-[1200px]:items-start min-[1200px]:justify-between">
          <div className="flex flex-col items-start gap-4 text-start">
            <Logo variant="white" className="h-7 w-[145px]" />
            <p className="text-base leading-[1.6] text-[#c3e2b1]">{pick(footer?.tagline, t("tagline"))}</p>
            <div dir="ltr" className="flex items-center gap-4 text-sm leading-[1.6] whitespace-nowrap text-white/70">
              <a
                href={`mailto:${email}`}
                className="focus-ring text-sm leading-[1.6] font-normal text-white/70 transition-colors duration-200 ease-[cubic-bezier(0.44,0,0.56,1)] hover:text-lime"
              >
                {email}
              </a>
              <p>{handle}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 min-[1200px]:contents">
            {columns.map((column, ci) => (
              <div key={ci} className="flex flex-col items-start gap-3.5 text-start">
                <h3 className={columnTitle}>{column.title}</h3>
                <ul className="flex flex-col gap-3.5">
                  {column.links.map((link, li) => (
                    <li key={li}>
                      {link.url ? (
                        <SmartLink href={link.url} className={footerLink}>
                          {link.label}
                        </SmartLink>
                      ) : (
                        <span className={footerLink}>{link.label}</span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="flex flex-col items-start gap-3 text-start">
            <h3 className={columnTitle}>{pick(footer?.getTheAppTitle, t("footer.download"))}</h3>
            <StoreButtons layout="column" messages="common.footer.stores" stores={footer?.stores} />
          </div>
        </div>

        <div className="h-px w-full bg-white/10" />

        <div className="flex flex-col gap-3 text-sm leading-[1.6] sm:flex-row sm:items-center sm:justify-between">
          <p className="text-white/60">{pick(footer?.copyright, t("footer.rights", { year }))}</p>
          <p className="text-white/50">{legalLine}</p>
        </div>
      </div>
    </footer>
    </div>
  );
}
