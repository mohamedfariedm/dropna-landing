"use client";

import { useMutation } from "@tanstack/react-query";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { SmartLink } from "@/components/ui/SmartLink";
import { CmsError, postCmsContact } from "@/lib/cms/api";
import { pick, pickUrl } from "@/lib/cms/helpers";
import type { CmsLocale, ContactFormContent, ContactRequest } from "@/lib/cms/types";
import { cn } from "@/lib/utils";

/** Bundled topics, used only while the CMS has no `contact-form` section. */
const fallbackTopics = [
  "previous_trip",
  "billing",
  "account",
  "suggestion",
  "other",
] as const;

type FieldName = "name" | "phone" | "email" | "topic" | "message" | "acceptedPrivacy";

const EMPTY_VALUES = {
  name: "",
  phone: "",
  email: "",
  topic: "",
  message: "",
  acceptedPrivacy: false,
};
type FormValues = typeof EMPTY_VALUES;

/** Entered data survives language switches and visits to the Privacy Policy. */
const DRAFT_KEY = "droobna:contact-draft";

/** Arabic-Indic (٠-٩) and Persian (۰-۹) digits → 0-9. */
function normalizeDigits(value: string) {
  return value
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06f0-\u06f9]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}

/** Field order, used to focus the first invalid one. */
const FIELD_ORDER: FieldName[] = ["name", "phone", "email", "topic", "message", "acceptedPrivacy"];

/** `5XXXXXXXX`, `05…`, `9665…`, `+9665…`, `009665…`; spaces ignored (same rule as the API). */
const SAUDI_MOBILE = /^(?:\+966|00966|966|0)?(5\d{8})$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactForm({ content }: { content?: ContactFormContent }) {
  const t = useTranslations("contact.form");
  const locale = useLocale() as CmsLocale;
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [successMessage, setSuccessMessage] = useState("");
  const [values, setValues] = useState<FormValues>(EMPTY_VALUES);
  const [restored, setRestored] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  // Restore the draft after hydration (sessionStorage is not available on the server).
  useEffect(() => {
    try {
      const saved = window.sessionStorage.getItem(DRAFT_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time client restore
      if (saved) setValues({ ...EMPTY_VALUES, ...(JSON.parse(saved) as Partial<FormValues>) });
    } catch {
      /* storage blocked: the form simply starts empty */
    }
    setRestored(true);
  }, []);

  useEffect(() => {
    if (!restored) return;
    try {
      window.sessionStorage.setItem(DRAFT_KEY, JSON.stringify(values));
    } catch {
      /* ignore */
    }
  }, [values, restored]);

  /** Update a field and clear its error as soon as the user corrects it. */
  function setField<K extends FieldName>(field: K, value: FormValues[K]) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      if (!current[field]) return current;
      const rest = { ...current };
      delete rest[field];
      return rest;
    });
  }

  function focusField(field: FieldName) {
    const el = formRef.current?.elements.namedItem(field);
    if (el instanceof HTMLElement) el.focus();
  }

  const mutation = useMutation({
    mutationFn: (body: ContactRequest) => postCmsContact(body, locale),
  });

  const topics = content?.items?.length
    ? content.items
        .filter((item) => item.value)
        .map((item) => ({ value: item.value!, label: pick(item.label, item.value!) }))
    : fallbackTopics.map((value) => ({ value, label: t(`inquiryOptions.${value}`) }));

  const privacyUrl = pickUrl(content?.privacyUrl, "/privacy");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrors({});
    setSuccessMessage("");
    mutation.reset();

    const name = values.name.trim();
    const phoneRaw = normalizeDigits(values.phone).replace(/[\s\-()]+/g, "");
    const email = values.email.trim();
    const topic = values.topic;
    const message = values.message.trim();
    const acceptedPrivacy = values.acceptedPrivacy;

    const next: Partial<Record<FieldName, string>> = {};
    if (name.length < 2 || name.length > 100) next.name = t("errors.name");
    const phoneMatch = phoneRaw.match(SAUDI_MOBILE);
    if (!phoneMatch) next.phone = t("errors.phone");
    if (!EMAIL.test(email) || email.length > 254) next.email = t("errors.email");
    if (!topics.some((item) => item.value === topic)) next.topic = t("errors.topic");
    if (message.length < 5 || message.length > 2000) next.message = t("errors.message");
    if (!acceptedPrivacy) next.acceptedPrivacy = t("errors.privacy");

    if (Object.keys(next).length) {
      setErrors(next);
      const first = FIELD_ORDER.find((field) => next[field]);
      if (first) requestAnimationFrame(() => focusField(first));
      return;
    }

    try {
      const result = await mutation.mutateAsync({
        name,
        phone: `+966${phoneMatch![1]}`,
        email,
        topic,
        message,
        acceptedPrivacy: true,
      });
      setSuccessMessage(pick(result.message, t("success")));
      setValues(EMPTY_VALUES);
      try {
        window.sessionStorage.removeItem(DRAFT_KEY);
      } catch {
        /* ignore */
      }
    } catch (error) {
      // 400: the API names the invalid fields (`data.fields`); mark each of them.
      // Its full message (already in the page language) is shown under the form.
      if (error instanceof CmsError && error.status === 400) {
        const fieldErrors: Partial<Record<FieldName, string>> = {};
        if (error.code === "CONTACT_INVALID_TOPIC") {
          // Not inside data.fields: the summary message belongs to the topic field.
          fieldErrors.topic = error.message;
        } else if (error.fields && !Array.isArray(error.fields)) {
          // { field: sentence }, already translated by the API: show as is.
          for (const [field, sentence] of Object.entries(error.fields)) {
            fieldErrors[field as FieldName] = sentence;
          }
        } else {
          // Older format (list of names): use our own sentences.
          const fieldMessage: Record<FieldName, string> = {
            name: t("errors.name"),
            phone: t("errors.phone"),
            email: t("errors.email"),
            topic: t("errors.topic"),
            message: t("errors.message"),
            acceptedPrivacy: t("errors.privacy"),
          };
          (error.fields ?? []).forEach((field) => {
            if (field in fieldMessage) fieldErrors[field as FieldName] = fieldMessage[field as FieldName];
          });
        }
        setErrors(fieldErrors);
        const first = FIELD_ORDER.find((field) => fieldErrors[field]);
        if (first) requestAnimationFrame(() => focusField(first));
      }
    }
  }

  const apiError = mutation.error;
  const errorText =
    apiError instanceof CmsError && apiError.status === 429
      ? t("errors.rateLimit")
      : apiError instanceof CmsError && apiError.status === 400
        ? apiError.message
        : t("error");

  const errorId = (field: FieldName) => `contact-error-${field}`;
  /** Ties each control to its error text for screen readers. */
  const a11y = (field: FieldName) => ({
    id: `contact-${field}`,
    "aria-invalid": errors[field] ? (true as const) : undefined,
    "aria-describedby": errors[field] ? errorId(field) : undefined,
  });

  /* Figma Web/Field: 16px Regular, h56, radius 16, px 18 */
  const fieldClass =
    "focus-ring h-14 w-full min-w-0 max-w-full rounded-2xl border border-[#dce4d6] bg-[#F6F8F5] px-4 text-[16px] font-normal leading-[1.6] text-[#1f1f1f] outline-none transition placeholder:text-[#8A9484] focus:ring-2 focus:ring-forest/20 sm:px-[18px]";

  const privacyLinkClass = "font-medium text-[#3f7a22] underline underline-offset-2";

  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      className="flex w-full min-w-0 max-w-full flex-col gap-5 sm:gap-6"
      noValidate
    >
      <div className="grid w-full min-w-0 grid-cols-1 gap-[18px] sm:grid-cols-2 sm:gap-x-5 sm:gap-y-6">
        <Field label={pick(content?.nameLabel, t("fullName"))} error={errors.name} field="name">
          <input
            name="name"
            value={values.name}
            onChange={(e) => setField("name", e.target.value)}
            {...a11y("name")}
            required
            maxLength={100}
            autoComplete="name"
            placeholder={pick(content?.namePlaceholder, t("fullNamePlaceholder"))}
            className={fieldClass}
          />
        </Field>
        <Field label={pick(content?.phoneLabel, t("phone"))} error={errors.phone} field="phone">
          <div
            dir="ltr"
            className="flex h-14 w-full min-w-0 max-w-full items-center gap-2.5 overflow-hidden rounded-2xl border border-[#dce4d6] bg-[#F6F8F5] px-4 sm:px-[18px]"
          >
            <span className="shrink-0 font-[family-name:var(--font-body)] text-[16px] font-semibold leading-none text-[#1f1f1f]">
              {pick(content?.phonePrefix, "+966")}
            </span>
            <span className="h-6 w-px shrink-0 bg-[#dce4d6]" aria-hidden />
            <input
              name="phone"
              value={values.phone}
              onChange={(e) => setField("phone", normalizeDigits(e.target.value))}
              {...a11y("phone")}
              inputMode="tel"
              autoComplete="tel-national"
              required
              placeholder={pick(content?.phonePlaceholder, t("phonePlaceholder"))}
              className="focus-ring min-w-0 flex-1 border-0 bg-transparent text-[16px] font-normal leading-[1.6] text-[#1f1f1f] outline-none placeholder:text-[#8A9484]"
            />
          </div>
        </Field>
        <Field label={pick(content?.emailLabel, t("email"))} error={errors.email} field="email">
          <input
            name="email"
            value={values.email}
            onChange={(e) => setField("email", e.target.value)}
            {...a11y("email")}
            type="email"
            required
            maxLength={254}
            autoComplete="email"
            placeholder={pick(content?.emailPlaceholder, t("emailPlaceholder"))}
            className={fieldClass}
            dir="ltr"
          />
        </Field>
        <Field label={pick(content?.topicLabel, t("inquiryType"))} error={errors.topic} field="topic">
          <div className="relative w-full min-w-0 max-w-full">
            <select
              name="topic"
              required
              value={values.topic}
              onChange={(e) => setField("topic", e.target.value)}
              {...a11y("topic")}
              className={cn(fieldClass, "appearance-none pe-11")}
            >
              <option value="" disabled>
                {pick(content?.topicPlaceholder, t("inquiryPlaceholder"))}
              </option>
              {topics.map((topic) => (
                <option key={topic.value} value={topic.value}>
                  {topic.label}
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

      <Field label={pick(content?.messageLabel, t("message"))} error={errors.message} field="message">
        <textarea
          name="message"
          value={values.message}
          onChange={(e) => setField("message", e.target.value)}
          {...a11y("message")}
          required
          rows={5}
          maxLength={2000}
          placeholder={pick(content?.messagePlaceholder, t("messagePlaceholder"))}
          className={cn(fieldClass, "h-[148px] resize-y py-4")}
        />
      </Field>

      <label className="flex w-full min-w-0 items-start gap-3 text-[14px] font-normal leading-[1.65] text-[#373737] sm:items-center sm:text-[15px] sm:leading-[1.6]">
        <input
          type="checkbox"
          name="acceptedPrivacy"
          checked={values.acceptedPrivacy}
          onChange={(e) => setField("acceptedPrivacy", e.target.checked)}
          {...a11y("acceptedPrivacy")}
          required
          className="mt-0.5 size-[22px] shrink-0 rounded-[7px] border-[1.5px] border-[#b9c6b1] accent-forest sm:mt-0"
        />
        <span className="min-w-0 flex-1">
          {content?.consentLink ? (
            <>
              {content.consentPrefix ? `${content.consentPrefix} ` : null}
              <SmartLink href={privacyUrl} className={privacyLinkClass}>
                {content.consentLink}
              </SmartLink>
              {content.consentSuffix ? ` ${content.consentSuffix}` : null}
            </>
          ) : locale === "ar" ? (
            <>
              قرأت{" "}
              <SmartLink href={privacyUrl} className={privacyLinkClass}>
                سياسة الخصوصية
              </SmartLink>
              ، وأوافق على استخدام بياناتي للرد على رسالتي.
            </>
          ) : (
            <>
              I have read the{" "}
              <SmartLink href={privacyUrl} className={privacyLinkClass}>
                Privacy Policy
              </SmartLink>{" "}
              and agree to the use of my data to reply to this message.
            </>
          )}
        </span>
      </label>
      {errors.acceptedPrivacy ? (
        <p id={errorId("acceptedPrivacy")} role="alert" className="text-sm text-red-700">
          {errors.acceptedPrivacy}
        </p>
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
          <span className="min-w-0">{pick(content?.privacyNote, t("privacyNote"))}</span>
        </p>
        <button
          type="submit"
          disabled={mutation.isPending}
          className="focus-ring inline-flex h-[52px] w-auto self-end shrink-0 items-center justify-center gap-2.5 rounded-full bg-lime px-7 text-[16px] font-semibold leading-none text-[#1f1f1f] transition hover:brightness-95 disabled:opacity-60 sm:absolute sm:right-0 sm:w-auto"
        >
          {mutation.isPending ? t("submitting") : pick(content?.submitLabel, t("submit"))}
          <Image
            src="/assets/icons/arrow.svg"
            alt=""
            width={18}
            height={18}
            className="size-[18px] shrink-0 ltr:-scale-x-100"
          />
        </button>
      </div>

      {successMessage ? (
        <p role="status" className="rounded-xl bg-lime/20 px-4 py-3 text-sm text-forest">
          {successMessage}
        </p>
      ) : null}
      {mutation.isError ? (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorText}
        </p>
      ) : null}
    </form>
  );
}

function Field({
  label,
  error,
  field,
  children,
}: {
  label: string;
  error?: string;
  field: FieldName;
  children: React.ReactNode;
}) {
  return (
    <label className="block w-full min-w-0 max-w-full space-y-2">
      {/* Figma: IBM Plex Medium 14 / 1.6 */}
      <span className="block text-[14px] font-medium leading-[1.6] text-[#1f1f1f]">
        {label}
      </span>
      {children}
      {error ? (
        <span id={`contact-error-${field}`} role="alert" className="block text-xs text-red-700">
          {error}
        </span>
      ) : null}
    </label>
  );
}
