/**
 * Public CMS response shapes (see Droobna "Website CMS: Website Integration Guide").
 * Every field is optional on purpose: the admin may leave any text empty, and the
 * website falls back to its bundled copy so the design never breaks.
 */
export type CmsLocale = "ar" | "en";

export type CmsSlug = "home" | "global" | "contact" | "privacy" | "terms" | "faq";

export interface CmsEnvelope<T> {
  success: boolean;
  statusCode: number;
  message: string;
  code?: string;
  data: T;
}

export interface CmsSection<TType extends string = string, TContent = Record<string, unknown>> {
  id: string;
  type: TType;
  content: TContent;
}

export interface CmsPage {
  slug: CmsSlug;
  title: string;
  sections: CmsSection[];
}

/* ----------------------------- shared pieces ----------------------------- */

export interface CmsLink {
  label?: string;
  url?: string;
}

export interface CmsStore {
  label?: string;
  store?: "app-store" | "google-play";
  url?: string;
  icon?: string;
}

export interface CmsTitleItem {
  title?: string;
  subtitle?: string;
  image?: string;
}

/* --------------------------------- home --------------------------------- */

export interface HeroContent {
  title?: string;
  subtitle?: string;
  image?: string;
}

export interface StepsShowcaseContent {
  title?: string;
  items?: CmsTitleItem[];
}

export interface ServiceCardsContent {
  title?: string;
  subtitle?: string;
  items?: CmsTitleItem[];
}

export interface ClassListContent {
  title?: string;
  subtitle?: string;
  items?: { name?: string; description?: string; image?: string }[];
}

export interface FeatureGridContent {
  title?: string;
  image?: string;
  items?: { title?: string; subtitle?: string; icon?: string }[];
}

export interface CaptainPlansContent {
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  ctaLabel?: string;
  /** App Store / Google Play listings for the "Join as a captain" call to action. */
  ctaUrlAppStore?: string;
  ctaUrlPlayStore?: string;
  items?: {
    eyebrow?: string;
    title?: string;
    subtitle?: string;
    image?: string;
    highlighted?: boolean;
  }[];
}

export interface PaymentMethodsContent {
  title?: string;
  subtitle?: string;
  items?: { name?: string; logo?: string }[];
}

export interface AppDownloadContent {
  title?: string;
  subtitle?: string;
  image?: string;
  stores?: CmsStore[];
}

/* -------------------------------- global -------------------------------- */

export interface FooterContent {
  tagline?: string;
  copyright?: string;
  getTheAppTitle?: string;
  crLabel?: string;
  vatLabel?: string;
  logo?: string;
  email?: string;
  handle?: string;
  crNumber?: string;
  vatNumber?: string;
  columns?: { title?: string; links?: CmsLink[] }[];
  stores?: CmsStore[];
}

/* ------------------------------- contact -------------------------------- */

export interface PageHeaderContent {
  breadcrumbHome?: string;
  breadcrumbCurrent?: string;
  counter?: string;
  title?: string;
  subtitle?: string;
  homeUrl?: string;
  email?: string;
  handle?: string;
}

export interface ContactCardsContent {
  title?: string;
  items?: {
    label?: string;
    value?: string;
    note?: string;
    icon?: string;
    highlighted?: boolean;
    url?: string;
  }[];
}

export interface FaqShortcutsContent {
  title?: string;
  subtitle?: string;
  buttonLabel?: string;
  buttonUrl?: string;
  items?: CmsLink[];
}

/**
 * The guide only says "labels and placeholders for each field". These are the
 * key names the website reads; see docs/BACKEND_CMS_MISSING_DATA.md.
 */
export interface ContactFormContent {
  title?: string;
  subtitle?: string;
  nameLabel?: string;
  namePlaceholder?: string;
  phoneLabel?: string;
  phonePlaceholder?: string;
  emailLabel?: string;
  emailPlaceholder?: string;
  topicLabel?: string;
  topicPlaceholder?: string;
  messageLabel?: string;
  messagePlaceholder?: string;
  consentPrefix?: string;
  consentLink?: string;
  consentSuffix?: string;
  submitLabel?: string;
  privacyNote?: string;
  phonePrefix?: string;
  privacyUrl?: string;
  items?: { value?: string; label?: string }[];
}

/* --------------------------------- faq ---------------------------------- */

export interface FaqHeaderContent {
  breadcrumbHome?: string;
  breadcrumbCurrent?: string;
  counter?: string;
  title?: string;
  subtitle?: string;
  searchPlaceholder?: string;
  searchButton?: string;
  allLabel?: string;
  noResults?: string;
  homeUrl?: string;
}

export interface HelpCardContent {
  title?: string;
  subtitle?: string;
  buttonLabel?: string;
  buttonUrl?: string;
  items?: CmsLink[];
}

export interface FaqQuestion {
  id: string;
  question: string;
  answer: string;
}

export interface FaqCategory {
  id: string;
  name: string;
  count: number;
  questions: FaqQuestion[];
}

export interface FaqResult {
  categories: FaqCategory[];
}

/* -------------------------------- legal --------------------------------- */

export interface LegalHeaderContent {
  breadcrumbHome?: string;
  breadcrumbCurrent?: string;
  counter?: string;
  title?: string;
  subtitle?: string;
  homeUrl?: string;
  lastUpdatedLabel?: string;
  readTime?: string;
  tocTitle?: string;
  lastUpdatedAt?: string;
  lastUpdatedDate?: string;
  toc?: { id: string; number: string; title: string }[];
}

export interface PolicyHighlightsContent {
  title?: string;
  subtitle?: string;
  items?: { text?: string }[];
}

export type PolicyBlock =
  | { kind: "paragraph"; text?: string }
  | { kind: "list"; items?: { text?: string }[]; boxed?: boolean }
  | { kind: "definition-list"; items?: { lead?: string; text?: string }[] }
  | { kind: "cards"; items?: { title?: string; text?: string; highlighted?: boolean }[] };

export interface PolicySectionContent {
  title?: string;
  blocks?: PolicyBlock[];
}

export interface CtaBannerContent {
  title?: string;
  text?: string;
  buttonLabel?: string;
  buttonUrl?: string;
}

/* ------------------------------- contact POST ---------------------------- */

export interface ContactRequest {
  name: string;
  phone: string;
  email: string;
  topic: string;
  message: string;
  acceptedPrivacy: true;
}
