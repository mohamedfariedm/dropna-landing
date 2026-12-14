"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { EditorialHero } from "@/components/layout/EditorialHero";
import { SmartLink } from "@/components/ui/SmartLink";
import { ContactForm } from "@/features/contact/ContactForm";
import { findSection, pick, pickUrl } from "@/lib/cms/helpers";
import type {
  CmsPage,
  ContactCardsContent,
  ContactFormContent,
  FaqShortcutsContent,
  PageHeaderContent,
} from "@/lib/cms/types";
import { publicEnv } from "@/lib/env";
import { cn } from "@/lib/utils";

type Channel = {
  title: string;
  body: string;
  hint: string;
  href?: string;
  icon: string;
  /** Bundled SVG for a dark card needs inverting; CMS icons are already coloured. */
  invertOnDark?: boolean;
  dark?: boolean;
};

export function ContactPage({ page }: { page: CmsPage | null }) {
  const t = useTranslations("contact");
  const header = findSection<PageHeaderContent>(page, "page-header");
  const cards = findSection<ContactCardsContent>(page, "contact-cards");
  const shortcuts = findSection<FaqShortcutsContent>(page, "faq-shortcuts");
  const form = findSection<ContactFormContent>(page, "contact-form");

  const email = pick(header?.email, publicEnv.NEXT_PUBLIC_SUPPORT_EMAIL);
  const social = pick(header?.handle, publicEnv.NEXT_PUBLIC_SOCIAL_HANDLE);
  const hotline = publicEnv.NEXT_PUBLIC_TRANSPORT_HOTLINE;

  /* Bundled cards, in the CMS order: email, social, app, hotline. */
  const fallbackChannels: Channel[] = [
    {
      title: t("direct.emailLabel"),
      body: email,
      hint: t("direct.emailHint"),
      href: `mailto:${email}`,
      icon: "/assets/icons/mail.svg",
    },
    {
      title: t("direct.socialLabel"),
      body: social,
      hint: t("direct.socialHint"),
      icon: "/assets/icons/at.svg",
    },
    {
      title: t("direct.appTitle"),
      body: t("direct.appCta"),
      hint: t("direct.appHint"),
      icon: "/assets/icons/car.svg",
    },
    {
      title: t("direct.hotlineTitle"),
      body: hotline,
      hint: t("direct.hotlineHint"),
      href: `tel:${hotline}`,
      icon: "/assets/icons/phone.svg",
      dark: true,
    },
  ];

  const channels: Channel[] = cards?.items?.length
    ? cards.items.map((item, i) => {
        const fallback = fallbackChannels[i];
        const dark = item.highlighted ?? fallback?.dark ?? false;
        return {
          title: pick(item.label, fallback?.title ?? ""),
          body: pick(item.value, fallback?.body ?? ""),
          hint: pick(item.note, fallback?.hint ?? ""),
          href: pickUrl(item.url, fallback?.href ?? "") || undefined,
          icon: pick(item.icon, fallback?.icon ?? "/assets/icons/mail.svg"),
          invertOnDark: !item.icon && fallback?.icon !== "/assets/icons/phone.svg",
          dark,
        };
      })
    : fallbackChannels.map((channel) => ({
        ...channel,
        invertOnDark: channel.icon !== "/assets/icons/phone.svg",
      }));

  const designChips = (t.raw("faqTeaser.chips") as string[]).map((label) => ({ label, url: "/faq" }));
  const cmsChips = (shortcuts?.items ?? [])
    .map((item) => ({ label: item.label ?? "", url: pickUrl(item.url, "/faq") }))
    .filter((item) => item.label);
  const teaserChips = cmsChips.length ? cmsChips : designChips;

  return (
    <div className="bg-cream" data-footer-bg="cream">
      <EditorialHero
        pageIndex={pick(header?.counter, t("pageIndex"))}
        title={pick(header?.title, t("hero.title"))}
        subtitle={pick(header?.subtitle, t("hero.subtitle"))}
        breadcrumbHomeLabel={pick(header?.breadcrumbHome, t("breadcrumb.home"))}
        breadcrumbCurrent={pick(header?.breadcrumbCurrent, t("breadcrumb.current"))}
        homeHref={pick(header?.homeUrl, "/")}
        meta={
          <>
            <a href={`mailto:${email}`} dir="auto" className="hover:text-white">
              {email}
            </a>
            <p dir="auto">{social}</p>
          </>
        }
      />

      <div className="mx-auto w-full max-w-[1440px] overflow-x-clip px-4 pb-16 pt-8 sm:px-10 sm:pb-24 sm:pt-24 lg:px-20">
        {/* Form first on mobile; desktop: channels 440 + gap 32 + form 808 */}
        <div className="flex w-full min-w-0 flex-col gap-4 sm:gap-8 lg:flex-row lg:items-start lg:gap-8">
          <div className="flex w-full min-w-0 flex-1 flex-col gap-5 overflow-hidden rounded-[24px] bg-white p-4 sm:gap-8 sm:rounded-[32px] sm:p-12 lg:max-w-[808px] lg:p-12">
            <div className="min-w-0 space-y-1.5 sm:space-y-2">
              <h2 className="text-[24px] font-bold leading-[1.35] text-[#1f1f1f] min-[810px]:text-[28px] min-[810px]:leading-[1.3] min-[1200px]:text-[36px]">
                {pick(form?.title, t("form.title"))}
              </h2>
              <p className="text-[14px] font-normal leading-[1.65] text-[#373737] min-[810px]:text-[15px] min-[810px]:leading-[1.6] min-[1200px]:text-base">
                {pick(form?.subtitle, t("form.subtitle"))}
              </p>
            </div>
            <ContactForm content={form} />
          </div>

          <div className="flex w-full min-w-0 shrink-0 flex-col gap-4 lg:w-[440px]">
            <h2 className="text-[17px] font-semibold leading-[1.4] text-[#1f1f1f] sm:text-[18px]">
              {pick(cards?.title, t("direct.title"))}
            </h2>
            {channels.map((channel, i) => (
              <ChannelCard key={i} {...channel} />
            ))}
          </div>
        </div>

        <div className="mt-4 w-full min-w-0 rounded-[24px] bg-white p-4 sm:mt-8 sm:rounded-[28px] sm:px-10 sm:py-9">
          <div className="flex w-full min-w-0 flex-col gap-4 sm:gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0 lg:max-w-[220px]">
              <h2 className="text-[20px] font-bold leading-[1.35] text-[#1f1f1f] min-[810px]:text-[22px] min-[1200px]:text-2xl">
                {pick(shortcuts?.title, t("faqTeaser.title"))}
              </h2>
              <p className="mt-1.5 text-[15px] font-normal leading-[1.65] text-[#373737] sm:mt-2">
                {pick(shortcuts?.subtitle, t("faqTeaser.subtitle"))}
              </p>
            </div>

            <ul className="flex min-w-0 flex-wrap justify-start gap-2 sm:justify-center sm:gap-3">
              {teaserChips.map((chip) => (
                <li key={chip.label} className="min-w-0">
                  <SmartLink
                    href={chip.url}
                    className="block rounded-full bg-cream px-3.5 py-2 text-[14px] font-medium leading-[1.4] text-[#1f1f1f] transition hover:bg-forest/5 sm:px-[18px] sm:py-2.5"
                  >
                    {chip.label}
                  </SmartLink>
                </li>
              ))}
            </ul>

            <SmartLink
              href={pickUrl(shortcuts?.buttonUrl, "/faq")}
              className="focus-ring inline-flex h-[52px] w-full shrink-0 items-center justify-center gap-2.5 rounded-full border border-[rgba(31,31,31,0.16)] px-7 text-[16px] font-semibold leading-none text-[#1f1f1f] transition hover:bg-cream/60 sm:w-auto"
            >
              {pick(shortcuts?.buttonLabel, t("faqTeaser.all"))}
              <Image
                src="/assets/icons/arrow.svg"
                alt=""
                width={18}
                height={18}
                className="size-[18px] ltr:-scale-x-100"
              />
            </SmartLink>
          </div>
        </div>
      </div>
    </div>
  );
}

function ChannelCard({ title, body, hint, href, icon, dark, invertOnDark }: Channel) {
  const inner = (
    <>
      <div
        className={cn(
          "flex size-11 shrink-0 items-center justify-center rounded-[14px] sm:size-[52px] sm:rounded-2xl",
          dark ? "bg-white/8" : "bg-cream",
        )}
      >
        <Image
          src={icon}
          alt=""
          width={24}
          height={24}
          className={cn(
            "size-[22px] object-contain sm:size-6",
            dark && invertOnDark && "brightness-0 invert",
          )}
        />
      </div>
      <div className="min-w-0 flex-1 space-y-0.5 text-start sm:space-y-1">
        <p
          className={cn(
            "text-[14px] font-medium leading-[1.6] sm:text-[15px]",
            dark ? "text-white" : "text-[#373737]",
          )}
        >
          {title}
        </p>
        <p
          className={cn(
            "break-words font-semibold leading-[1.5]",
            dark
              ? "font-[family-name:var(--font-body)] text-[44px] leading-[1.2] text-lime"
              : "text-[20px] text-[#1f1f1f]",
          )}
        >
          {body}
        </p>
        <p
          className={cn(
            "text-[14px] font-normal leading-[1.6] sm:text-[15px]",
            dark ? "text-white" : "text-[#373737]",
          )}
        >
          {hint}
        </p>
      </div>
    </>
  );

  const className = cn(
    "focus-ring flex w-full min-w-0 items-start gap-3.5 rounded-[22px] p-5 transition sm:gap-4 sm:rounded-[28px] sm:p-7",
    dark ? "bg-forest text-cream" : "bg-white hover:-translate-y-0.5",
  );

  if (href) {
    return (
      <SmartLink href={href} className={className}>
        {inner}
      </SmartLink>
    );
  }

  return <div className={className}>{inner}</div>;
}
