import { publicEnv } from "@/lib/env";
import type {
  CmsEnvelope,
  CmsLocale,
  CmsPage,
  CmsSlug,
  ContactRequest,
  FaqResult,
} from "./types";

/** Content only changes when an admin saves, so a short cache is enough. */
const PAGE_REVALIDATE_SECONDS = 60;

export function cmsBaseUrl() {
  return publicEnv.NEXT_PUBLIC_CMS_API_URL.replace(/\/$/, "");
}

export class CmsError extends Error {
  status: number;
  code?: string;
  /**
   * Invalid fields. `POST /contact` sends `{ field: sentence }` (already in the
   * request language); other endpoints send a list of field names.
   */
  fields?: string[] | Record<string, string>;

  constructor(
    message: string,
    status: number,
    code?: string,
    fields?: string[] | Record<string, string>,
  ) {
    super(message);
    this.name = "CmsError";
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

async function readEnvelope<T>(res: Response): Promise<T> {
  return (await readResponse<T>(res)).data;
}

async function readResponse<T>(res: Response): Promise<{ data: T; message: string }> {
  let body: Partial<CmsEnvelope<T>> & { data?: { fields?: CmsError["fields"] } | T } = {};
  try {
    body = await res.json();
  } catch {
    /* non-JSON error page (proxy / network) */
  }
  if (!res.ok || body.success === false) {
    const fields =
      body.data && typeof body.data === "object" && "fields" in body.data
        ? (body.data as { fields?: CmsError["fields"] }).fields
        : undefined;
    throw new CmsError(
      body.message || res.statusText || "Request failed",
      body.statusCode ?? res.status,
      body.code,
      fields,
    );
  }
  return { data: body.data as T, message: body.message ?? "" };
}

/**
 * `GET /p/:slug?lang=` — server side, cached for a minute.
 * Returns `null` on 404 / network error so the page can fall back to its bundled copy.
 */
export async function getCmsPage(slug: CmsSlug, lang: CmsLocale): Promise<CmsPage | null> {
  try {
    const res = await fetch(`${cmsBaseUrl()}/p/${slug}?lang=${lang}`, {
      headers: { Accept: "application/json", "Accept-Language": lang },
      next: { revalidate: PAGE_REVALIDATE_SECONDS, tags: [`cms:${slug}`] },
    });
    return await readEnvelope<CmsPage>(res);
  } catch (error) {
    console.warn(`[cms] page "${slug}" (${lang}) unavailable:`, (error as Error).message);
    return null;
  }
}

/** `GET /faq?lang=&q=&categoryId=` — called from the browser (search box). */
export async function getCmsFaq(
  lang: CmsLocale,
  params: { q?: string; categoryId?: string } = {},
  signal?: AbortSignal,
): Promise<FaqResult> {
  const search = new URLSearchParams({ lang });
  if (params.q?.trim()) search.set("q", params.q.trim());
  if (params.categoryId) search.set("categoryId", params.categoryId);
  const res = await fetch(`${cmsBaseUrl()}/faq?${search}`, {
    headers: { Accept: "application/json", "Accept-Language": lang },
    signal,
  });
  return readEnvelope<FaqResult>(res);
}

/** Server-side variant used for the first render (and SEO JSON-LD). */
export async function getCmsFaqServer(lang: CmsLocale): Promise<FaqResult | null> {
  try {
    const res = await fetch(`${cmsBaseUrl()}/faq?lang=${lang}`, {
      headers: { Accept: "application/json", "Accept-Language": lang },
      next: { revalidate: PAGE_REVALIDATE_SECONDS, tags: ["cms:faq-questions"] },
    });
    return await readEnvelope<FaqResult>(res);
  } catch (error) {
    console.warn(`[cms] faq (${lang}) unavailable:`, (error as Error).message);
    return null;
  }
}

/**
 * `POST /contact` — sent straight from the browser so the backend's
 * 5-messages-per-hour limit applies to the visitor's IP, not to our server.
 */
export async function postCmsContact(body: ContactRequest, lang: CmsLocale) {
  const res = await fetch(`${cmsBaseUrl()}/contact`, {
    method: "POST",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      "Accept-Language": lang,
    },
    body: JSON.stringify(body),
  });
  /* `message` is the API's thank-you sentence, in the request language. */
  const { data, message } = await readResponse<{ id: string }>(res);
  return { ...data, message };
}
