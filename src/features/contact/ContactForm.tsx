"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { z } from "zod";
import { Link } from "@/i18n/navigation";
import type { LocaleCode } from "@/lib/api/types";
import { useContactMutation } from "@/lib/query/mutations/contact";
import { cn } from "@/lib/utils";

const inquiryTypes = [
  "previous_trip",
  "billing",
  "account",
  "suggestion",
  "other",
] as const;

export function ContactForm() {
  const t = useTranslations("contact.form");
  const locale = useLocale() as LocaleCode;
  const mutation = useContactMutation();
  const [errors, setErrors] = useState<Record<string, string>>({});

  const schema = z.object({
    fullName: z.string().min(2),
    phone: z.string().optional(),
    email: z.string().email(),
    inquiryType: z.enum(inquiryTypes),
    tripId: z.string().optional(),
    message: z.string().min(10),
    privacyAccepted: z.literal(true),
  });

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrors({});
    const form = new FormData(e.currentTarget);
    const rawPhone = String(form.get("phone") || "").trim();
    const raw = {
      fullName: String(form.get("fullName") || ""),
      phone: rawPhone
        ? rawPhone.startsWith("+")
          ? rawPhone
          : `+966${rawPhone.replace(/\s/g, "")}`
        : undefined,
      email: String(form.get("email") || ""),
      inquiryType: String(form.get("inquiryType") || ""),
      tripId: undefined,
      message: String(form.get("message") || ""),
      privacyAccepted: form.get("privacyAccepted") === "on",
    };

    const parsed = schema.safeParse(raw);
    if (!parsed.success) {
      const next: Record<string, string> = {};
      parsed.error.issues.forEach((issue) => {
        const key = String(issue.path[0] || "form");
        next[key] = issue.message;
      });
      setErrors(next);
      return;
    }

    try {
      await mutation.mutateAsync({
        ...parsed.data,
        locale,
      });
      e.currentTarget.reset();
    } catch {
      // surfaced via mutation.error
    }
  }

  /* Figma Web/Field: 16px Regular, h56, radius 16, px 18 */
  const fieldClass =
    "focus-ring h-14 w-full min-w-0 max-w-full rounded-2xl border border-[#dce4d6] bg-[#F6F8F5] px-4 text-[16px] font-normal leading-[1.6] text-[#1f1f1f] outline-none transition placeholder:text-[#8A9484] focus:ring-2 focus:ring-forest/20 sm:px-[18px]";

  return (
    <form
      onSubmit={onSubmit}
      className="flex w-full min-w-0 max-w-full flex-col gap-5 sm:gap-6"
      noValidate
    >
      <div className="grid w-full min-w-0 grid-cols-1 gap-[18px] sm:grid-cols-2 sm:gap-x-5 sm:gap-y-6">
        <Field label={t("fullName")} error={errors.fullName}>
          <input
            name="fullName"
            required
            placeholder={t("fullNamePlaceholder")}
            className={fieldClass}
          />
        </Field>
        <Field label={t("phone")} error={errors.phone}>
          <div
            dir="ltr"
            className="flex h-14 w-full min-w-0 max-w-full items-center gap-2.5 overflow-hidden rounded-2xl border border-[#dce4d6] bg-[#F6F8F5] px-4 sm:px-[18px]"
          >
            <span className="shrink-0 font-[family-name:var(--font-body)] text-[16px] font-semibold leading-none text-[#1f1f1f]">
              +966
            </span>
            <span className="h-6 w-px shrink-0 bg-[#dce4d6]" aria-hidden />
            <input
              name="phone"
              inputMode="tel"
              placeholder={t("phonePlaceholder")}
              className="focus-ring min-w-0 flex-1 border-0 bg-transparent text-[16px] font-normal leading-[1.6] text-[#1f1f1f] outline-none placeholder:text-[#8A9484]"
            />
          </div>
        </Field>
        <Field label={t("email")} error={errors.email}>
          <input
            name="email"
            type="email"
            required
            placeholder={t("emailPlaceholder")}
            className={fieldClass}
            dir="ltr"
          />
        </Field>
        <Field label={t("inquiryType")} error={errors.inquiryType}>
          <div className="relative w-full min-w-0 max-w-full">
            <select
              name="inquiryType"
              required
              className={cn(fieldClass, "appearance-none pe-11")}
              defaultValue=""
            >
              <option value="" disabled>
                {t("inquiryPlaceholder")}
              </option>
              {inquiryTypes.map((type) => (
                <option key={type} value={type}>
                  {t(`inquiryOptions.${type}`)}
                </option>
              ))}
            </select>
            <span
              className="pointer-events-none absolute inset-y-0 end-3.5 flex items-center sm:end-4"
              aria-hidden
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 18 18"
                fill="none"
                className="text-[#1f1f1f]"
              >
                <path
                  d="M4.5 6.75 9 11.25l4.5-4.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </div>
        </Field>
      </div>

      <Field label={t("message")} error={errors.message}>
        <textarea
          name="message"
          required
          rows={5}
          placeholder={t("messagePlaceholder")}
          className={cn(fieldClass, "h-[148px] resize-y py-4")}
        />
      </Field>

      <label className="flex w-full min-w-0 items-start gap-3 text-[14px] font-normal leading-[1.65] text-[#373737] sm:items-center sm:text-[15px] sm:leading-[1.6]">
        <input
          type="checkbox"
          name="privacyAccepted"
          required
          className="mt-0.5 size-[22px] shrink-0 rounded-[7px] border-[1.5px] border-[#b9c6b1] accent-forest sm:mt-0"
        />
        <span className="min-w-0 flex-1">
          {locale === "ar" ? (
            <>
              قرأت{" "}
              <Link
                href="/privacy"
                className="font-medium text-[#3f7a22] underline underline-offset-2"
              >
                سياسة الخصوصية
              </Link>
              ، وأوافق على استخدام بياناتي للرد على رسالتي.
            </>
          ) : (
            <>
              I have read the{" "}
              <Link
                href="/privacy"
                className="font-medium text-[#3f7a22] underline underline-offset-2"
              >
                Privacy Policy
              </Link>{" "}
              and agree to the use of my data to reply to this message.
            </>
          )}
        </span>
      </label>
      {errors.privacyAccepted ? (
        <p className="text-sm text-red-700">{errors.privacyAccepted}</p>
      ) : null}

      <div className="hidden h-px w-full bg-[rgba(34,50,25,0.08)] sm:block" />

      <div className="flex w-full min-w-0 flex-col-reverse gap-4 sm:relative sm:min-h-[52px] sm:items-center">
        <p className="flex items-center justify-center gap-1.5 text-[13px] font-normal leading-[1.4] text-[#373737] sm:absolute sm:left-0 sm:justify-start sm:gap-2 sm:text-[14px]">
          <Image
            src="/assets/icons/lock.svg"
            alt=""
            width={18}
            height={18}
            className="size-4 shrink-0 sm:size-[18px]"
          />
          <span className="min-w-0">{t("privacyNote")}</span>
        </p>
        <button
          type="submit"
          disabled={mutation.isPending}
          className="focus-ring inline-flex h-[52px] w-full shrink-0 items-center justify-center gap-2.5 rounded-full bg-lime px-7 text-[16px] font-semibold leading-none text-[#1f1f1f] transition hover:brightness-95 disabled:opacity-60 sm:absolute sm:right-0 sm:w-auto"
        >
          {mutation.isPending ? t("submitting") : t("submit")}
          <Image
            src="/assets/icons/arrow.svg"
            alt=""
            width={18}
            height={18}
            className="size-[18px] shrink-0 ltr:-scale-x-100"
          />
        </button>
      </div>

      {mutation.isSuccess ? (
        <p className="rounded-xl bg-lime/20 px-4 py-3 text-sm text-forest">
          {t("success")}
        </p>
      ) : null}
      {mutation.isError ? (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {t("error")}
        </p>
      ) : null}
    </form>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block w-full min-w-0 max-w-full space-y-2">
      {/* Figma: IBM Plex Medium 14 / 1.6 */}
      <span className="block text-[14px] font-medium leading-[1.6] text-[#1f1f1f]">
        {label}
      </span>
      {children}
      {error ? <span className="block text-xs text-red-700">{error}</span> : null}
    </label>
  );
}
