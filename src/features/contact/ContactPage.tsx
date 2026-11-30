"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { EditorialHero } from "@/components/layout/EditorialHero";
import { ContactForm } from "@/features/contact/ContactForm";
import { Link } from "@/i18n/navigation";
import type { LocaleCode } from "@/lib/api/types";
import { publicEnv } from "@/lib/env";
import { useSettingsQuery } from "@/lib/query/queries/settings";
import { cn } from "@/lib/utils";

export function ContactPage() {
  const t = useTranslations("contact");
  const locale = useLocale() as LocaleCode;
  const { data: settings } = useSettingsQuery(locale);

  const email = settings?.supportEmail ?? publicEnv.NEXT_PUBLIC_SUPPORT_EMAIL;
  const social = settings?.socialHandle ?? publicEnv.NEXT_PUBLIC_SOCIAL_HANDLE;
  const hotline =
    settings?.transportHotline ?? publicEnv.NEXT_PUBLIC_TRANSPORT_HOTLINE;

  const teaserChips = t.raw("faqTeaser.chips") as string[];

  return (
    <div className="bg-cream">
      <EditorialHero
        pageIndex={t("pageIndex")}
        title={t("hero.title")}
        subtitle={t("hero.subtitle")}
        breadcrumbHomeLabel={t("breadcrumb.home")}
        breadcrumbCurrent={t("breadcrumb.current")}
        meta={
          <>
            <a href={`mailto:${email}`} className="hover:text-white">
              {email}
            </a>
            <p>{social}</p>
          </>
        }
      />

      <div className="mx-auto w-full max-w-[1440px] overflow-x-clip px-4 pb-16 pt-8 sm:px-10 sm:pb-24 sm:pt-24 lg:px-20">
        {/* Form first on mobile; desktop: channels 440 + gap 32 + form 808 */}
        <div className="flex w-full min-w-0 flex-col gap-4 sm:gap-8 lg:flex-row lg:items-start lg:gap-8">
          <div className="flex w-full min-w-0 flex-1 flex-col gap-5 overflow-hidden rounded-[24px] bg-white p-4 sm:gap-8 sm:rounded-[32px] sm:p-12 lg:max-w-[808px] lg:p-12">
            <div className="min-w-0 space-y-1.5 sm:space-y-2">
              <h2 className="text-[24px] font-bold leading-[1.35] text-[#1f1f1f] sm:text-[32px] sm:leading-[1.3]">
                {t("form.title")}
              </h2>
              <p className="text-[15px] font-normal leading-[1.65] text-[#373737] sm:text-[17px] sm:leading-[1.6]">
                {t("form.subtitle")}
              </p>
            </div>
            <ContactForm />
          </div>

          <div className="flex w-full min-w-0 shrink-0 flex-col gap-4 lg:w-[440px]">
            <h2 className="text-[17px] font-semibold leading-[1.4] text-[#1f1f1f] sm:text-[18px]">
              {t("direct.title")}
            </h2>
            <ChannelCard
              title={t("direct.emailLabel")}
              body={email}
              hint={t("direct.emailHint")}
              href={`mailto:${email}`}
              icon="/assets/icons/mail.svg"
            />
            <ChannelCard
              title={t("direct.socialLabel")}
              body={social}
              hint={t("direct.socialHint")}
              icon="/assets/icons/at.svg"
            />
            <ChannelCard
              title={t("direct.appTitle")}
              body={t("direct.appCta")}
              hint={t("direct.appHint")}
              icon="/assets/icons/car.svg"
            />
            <ChannelCard
              title={t("direct.hotlineTitle")}
              body={hotline}
              hint={t("direct.hotlineHint")}
              href={`tel:${hotline}`}
              icon="/assets/icons/phone.svg"
              dark
            />
          </div>
        </div>

        <div className="mt-4 w-full min-w-0 rounded-[24px] bg-white p-4 sm:mt-8 sm:rounded-[28px] sm:px-10 sm:py-9">
          <div className="flex w-full min-w-0 flex-col gap-4 sm:gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0 lg:max-w-[220px]">
              <h2 className="text-[22px] font-bold leading-[1.35] text-[#1f1f1f] sm:text-[28px] sm:leading-[34px]">
                {t("faqTeaser.title")}
              </h2>
              <p className="mt-1.5 text-[15px] font-normal leading-[1.65] text-[#373737] sm:mt-2">
                {t("faqTeaser.subtitle")}
              </p>
            </div>

            <ul className="flex min-w-0 flex-wrap justify-start gap-2 sm:justify-center sm:gap-3">
              {teaserChips.map((label) => (
                <li key={label} className="min-w-0">
                  <Link
                    href="/faq"
                    className="block rounded-full bg-cream px-3.5 py-2 text-[14px] font-medium leading-[1.4] text-[#1f1f1f] transition hover:bg-forest/5 sm:px-[18px] sm:py-2.5"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>

            <Link
              href="/faq"
              className="focus-ring inline-flex h-[52px] w-full shrink-0 items-center justify-center gap-2.5 rounded-full border border-[rgba(31,31,31,0.16)] px-7 text-[16px] font-semibold leading-none text-[#1f1f1f] transition hover:bg-cream/60 sm:w-auto"
            >
              {t("faqTeaser.all")}
              <Image
                src="/assets/icons/arrow.svg"
                alt=""
                width={18}
                height={18}
                className="size-[18px] ltr:-scale-x-100"
              />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function ChannelCard({
  title,
  body,
  hint,
  href,
  icon,
  dark,
}: {
  title: string;
  body: string;
  hint: string;
  href?: string;
  icon: string;
  dark?: boolean;
}) {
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
            "size-[22px] sm:size-6",
            dark && icon !== "/assets/icons/phone.svg" && "brightness-0 invert",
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
              ? "font-[family-name:var(--font-body)] text-[36px] leading-[1.2] text-lime sm:text-[44px]"
              : "text-[18px] text-[#1f1f1f] sm:text-[20px]",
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
      <a href={href} className={className}>
        {inner}
      </a>
    );
  }

  return <div className={className}>{inner}</div>;
}
