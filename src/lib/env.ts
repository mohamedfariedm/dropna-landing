import { z } from "zod";

/** Official Droobna store listings (used when no env / CMS link is set). */
export const APP_STORE_LISTING = "https://apps.apple.com/in/app/droobna-customer/id6748900710";
export const PLAY_STORE_LISTING = "https://play.google.com/store/apps/details?id=com.droob.customer";

/** A store link must point at an app listing, never a bare storefront homepage. */
function listingOr(value: string | undefined, fallback: string, marker: RegExp) {
  return value && marker.test(value) ? value : fallback;
}

const publicSchema = z.object({
  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
  NEXT_PUBLIC_API_BASE_URL: z.string().url().default("https://api.example.com"),
  NEXT_PUBLIC_API_PREFIX: z.string().default("/v1"),
  /** Public website CMS (pages, FAQ, contact form). */
  NEXT_PUBLIC_CMS_API_URL: z
    .string()
    .url()
    .default("https://backend.droobna.mtjrsahl-ksa.com/api/cms"),
  NEXT_PUBLIC_DEFAULT_LOCALE: z.enum(["ar", "en"]).default("ar"),
  NEXT_PUBLIC_SUPPORTED_LOCALES: z.string().default("ar,en"),
  NEXT_PUBLIC_APP_STORE_URL: z
    .string()
    .optional()
    .default(APP_STORE_LISTING),
  NEXT_PUBLIC_PLAY_STORE_URL: z
    .string()
    .optional()
    .default(PLAY_STORE_LISTING),
  NEXT_PUBLIC_SUPPORT_EMAIL: z
    .string()
    .email()
    .default("admin@droobnasa.com"),
  NEXT_PUBLIC_SOCIAL_HANDLE: z.string().default("@droobna"),
  NEXT_PUBLIC_TRANSPORT_HOTLINE: z.string().default("19929"),
});

const serverSchema = publicSchema.extend({
  API_SECRET: z.string().optional().default(""),
  CONTACT_WEBHOOK_URL: z.string().optional().default(""),
});

function readPublicEnv() {
  return publicSchema.parse({
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    NEXT_PUBLIC_API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL,
    NEXT_PUBLIC_API_PREFIX: process.env.NEXT_PUBLIC_API_PREFIX,
    NEXT_PUBLIC_CMS_API_URL: process.env.NEXT_PUBLIC_CMS_API_URL || undefined,
    NEXT_PUBLIC_DEFAULT_LOCALE: process.env.NEXT_PUBLIC_DEFAULT_LOCALE,
    NEXT_PUBLIC_SUPPORTED_LOCALES: process.env.NEXT_PUBLIC_SUPPORTED_LOCALES,
    NEXT_PUBLIC_APP_STORE_URL: listingOr(process.env.NEXT_PUBLIC_APP_STORE_URL, APP_STORE_LISTING, /\/app\/.*id\d+/),
    NEXT_PUBLIC_PLAY_STORE_URL: listingOr(process.env.NEXT_PUBLIC_PLAY_STORE_URL, PLAY_STORE_LISTING, /details\?id=/),
    NEXT_PUBLIC_SUPPORT_EMAIL: process.env.NEXT_PUBLIC_SUPPORT_EMAIL,
    NEXT_PUBLIC_SOCIAL_HANDLE: process.env.NEXT_PUBLIC_SOCIAL_HANDLE,
    NEXT_PUBLIC_TRANSPORT_HOTLINE: process.env.NEXT_PUBLIC_TRANSPORT_HOTLINE,
  });
}

export const publicEnv = readPublicEnv();

export function getServerEnv() {
  return serverSchema.parse({
    ...readPublicEnv(),
    API_SECRET: process.env.API_SECRET,
    CONTACT_WEBHOOK_URL: process.env.CONTACT_WEBHOOK_URL,
  });
}

export function getSupportedLocales() {
  return publicEnv.NEXT_PUBLIC_SUPPORTED_LOCALES.split(",").map((l) =>
    l.trim(),
  ) as Array<"ar" | "en">;
}
