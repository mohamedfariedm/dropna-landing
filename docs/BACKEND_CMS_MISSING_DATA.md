# Website CMS: missing data and backend issues

**For:** the backend / CMS team
**From:** the public website integration (`/api/cms`, dev: `https://backend.droobna.mtjrsahl-ksa.com/api/cms`)
**Checked on:** 2 December 2026, in `ar` and `en`. Re-checked after the backend update "Website integration for the CMS changes" (contact errors, footer links, credit card image).

## Backend update: status

| Item | Status on dev | Website |
|---|---|---|
| Contact 400: `data.fields` is `{ field: sentence }`, translated by `Accept-Language` | ✅ live (checked `ar` + `en`) | shows `data.fields[field]` under each input and `message` as the summary; `CONTACT_INVALID_TOPIC` goes on the topic field |
| Contact 201: translated thank-you `message` | ✅ documented | shows the API `message` (bundled text only if it is empty) |
| Phone formats incl. `009665…` | ✅ documented | client check now accepts `009665…` too |
| Footer columns with real `url`s (Home, Contact, FAQ, Privacy, Terms) | ✅ live | renders the CMS columns as sent |
| Footer `logo` → `cms/global/logo.png` | ⚠️ live but not usable yet, see 2 | still shows the design logo |
| Credit card logo per language (`pay-card-ar.png` / `pay-card.png`) | ✅ live | uses `logo` as sent; the temporary text-tile workaround is removed |

The website now reads every page, the FAQ and the contact form from the CMS. **Until the backend provides the data below, the website shows the design's content instead**: any empty text, empty link, missing image, missing section, missing FAQ questions, or the whole page when the CMS cannot be reached. Once the CMS has the data, the website uses it with no code change, except where a point says otherwise.

Design fallbacks on the website, for reference:

| Missing in the CMS | Website shows |
|---|---|
| Any text field | the design text for that field |
| Any link (`url`, `buttonUrl`, …) | the design link (routes, store links, `mailto:`, `tel:`) |
| Any image | the design image |
| A whole home section | the design section, in its design position |
| Legal header fields, highlights, sections or CTA | the design legal text |
| FAQ questions (empty or API error) | the design FAQ (12 questions, 4 categories) |
| `contact-form` section | the design form labels and topics |
| The whole page (404 / network error) | the whole design page |

Priority: **P1** = wrong or broken today, **P2** = the website works but the admin cannot control it, **P3** = nice to have.

---

## 1. Contact page

### 1.1 The `contact-form` section is missing (P1)

`GET /p/contact` returns only `page-header`, `contact-cards` and `faq-shortcuts`, in both languages. The guide says this page has a `contact-form` section with the labels and the topic choices. Without it:

- the website does not know the allowed `topic` values, so it sends its bundled values: `previous_trip`, `billing`, `account`, `suggestion`, `other`;
- all form labels, placeholders and the consent text come from the website bundle.

**Please add the section, and document its exact key names.** The guide only says "labels and placeholders for each field". The website reads these keys:

| Key | Used for | Example (en) |
|---|---|---|
| `title` | form heading | Send us a message |
| `subtitle` | text under the heading | Fill in the details and we'll reply to your email. |
| `nameLabel`, `namePlaceholder` | name field | Full name / Enter your name |
| `phoneLabel`, `phonePlaceholder` | phone field | Mobile number / 5X XXX XXXX |
| `phonePrefix` | text before the phone input | +966 |
| `emailLabel`, `emailPlaceholder` | email field | Email / name@example.com |
| `topicLabel`, `topicPlaceholder` | topic select | Inquiry type / Select inquiry type |
| `messageLabel`, `messagePlaceholder` | message field | Your message / Share the details… |
| `consentPrefix`, `consentLink`, `consentSuffix` | checkbox text, `consentLink` is the linked part | I have read the / Privacy Policy / and agree to… |
| `privacyUrl` | target of `consentLink` | /privacy |
| `submitLabel` | button | Send message |
| `privacyNote` | text next to the button | Your data is protected… |
| `items[]`: `value`, `label` | topic choices | `support` / Support |

If you use other key names, send them and we will map them. `title` and `subtitle` are not in the guide's field list; please add them (the design has a form heading and a sub-heading).

Also missing, and needed by the design (the website bundles them for now):

- a "sending…" button label (shown while the request runs);
- a success / thank-you text (today we show the API `message` style text from our bundle);
- a generic error text, and a "too many messages, try again later" text for **429**.

(Per-field validation texts and the thank-you text now come from the API: done.)

### 1.2 `POST /contact` accepts any `topic` (P1, still open)

The update says the topic check only runs once the `contact-form` section exists. Until then any `topic` is saved. This is fixed by 1.1.

- **Test record to delete:** one message was created on 2 December while checking this, id `253806883658272768` (name "Test User", email `t@example.com`, topic `zzz-invalid`). Please confirm it was deleted.

### 1.3 Status code (done)

Success is **201**; the new guide documents it. The website accepts it.

### 1.4 Validation messages (done)

`data.fields` is now `{ field: sentence }` in the request language. Checked on dev in `ar` and `en`; the website shows each sentence under its input.

### 1.5 `contact-cards` links (P2)

| Card | Field | Value today | Needed |
|---|---|---|---|
| Our accounts / حساباتنا | `url` | empty | link to the social profile |
| Issue with a ride? / مشكلة في رحلة؟ | `url` | empty | app link (store or deep link) |

### 1.6 `faq-shortcuts` links (P2)

All `items[].url` and `buttonUrl` are empty. The website falls back to `/faq` for all of them. Please set them (for example `/faq` for the button). If a shortcut should open one question, tell us the URL format you want (for example `/faq?q=cancel`), and we will support it.

---

## 2. Global page (footer)

| Field | Problem | Priority |
|---|---|---|
| `logo` | Now `…/cms/global/logo.png` (200), but it does **not** match the footer design: it is all lime green, while the design logo on the dark footer has **white** "OO" rings and a lime wordmark (the white variant). It is also small (150×29, so blurry on retina screens). The website keeps its design logo until this is fixed. Please upload the white variant as **SVG** (preferred) or PNG at 3× (≈450×87), transparent background. | P2 |
| `crNumber`, `vatNumber` | empty. The footer shows `——————`. | P1 (legal requirement) |
| `columns[].links[].url` | Done: all links now have real routes. The website renders the columns as sent (the "Droobna" column now has only Home; Services / Classes / Features are no longer in the footer). | done |
| `stores[].url` | empty. The website uses its env store links. | P1 |
| store badge prefix text | missing. The design shows two lines per badge ("Download on the" + "App Store", "GET IT ON" + "Google Play"). Only `label` exists. Please add e.g. `stores[].caption`. | P2 |
| header / navigation | there is no CMS data for the top navigation (Home, App, Services, Classes, Features, Contact us, language switch, "Get the app" button, mobile menu caption). These are still bundled. Please add a `header` section if the admin should edit them. | P2 |
| 404 page | no CMS page for the "page not found" screen (title, text, buttons). Still bundled. | P3 |

---

## 3. Home page

| Section | Problem | Priority |
|---|---|---|
| `app-download` | `stores[].url` empty (same as footer). | P1 |
| `captain-plans` | `ctaUrl` empty. The "Join as a captain" button falls back to the store link. Please set the captain app / sign-up link. | P1 |
| `payment-methods` | Done: the credit card logo is now per language (`pay-card-ar.png` for `ar`, `pay-card.png` for `en`). The website uses `logo` as sent. | done |
| `class-list` | Only "Droobna Plus" has an `image`. Lite, Droobna and Standard have none, so the website uses its bundled car images. Please add an image per class (1536×1024 PNG, transparent background, same framing as `class-plus.png`). | P2 |
| `steps-showcase` | The images are not usable by the design yet, so the website still shows its bundled phone screens (text comes from the CMS). The design draws the phone frame itself and needs **plain screen images**, same size for all three. Today: `step-book.png` and `step-track.png` are plain screens but small (297×567), and `step-choose.png` already includes a phone frame and shadow (527×659). Needed: three plain screenshots, 742×1600 (or 835×1800 for the middle one), per language. | P2 |
| `captain-plans` images | 398×371 (half the size the design uses, so blurry on retina screens) and English UI only. The Arabic page needs Arabic screenshots. The website keeps its bundled per-language images until these exist. Needed: 796×742 PNG, one per language. | P2 |
| scroll navigator labels | The side scroll navigator on the home page shows a short label per section (Home, App, Services, Classes, Features, Pay, Captains, Get the app). The CMS has no field for this. Please add e.g. `navLabel` to each home section. | P3 |
| two-line titles | The design sets the hero, captains and download titles on two lines. The website splits the CMS text at a line break, else after the first comma / full stop, else at the middle word. Please allow the admin to enter a line break (`\n`) in these titles so they control the split. | P3 |

---

## 4. SEO (all pages)

There is no meta data in the CMS. The website still uses bundled values for:

- `<title>` and meta description per page and language;
- Open Graph / social image.

Please add, for example, `seo: { title, description, image }` on each page response (outside `sections`). The page `title` field ("Home", "Contact us", …) is not enough for search results. **P2**

---

## 5. FAQ

Works as documented (search in both languages, empty result, ordering, counts). Two small notes:

- The `faq-shortcuts` / `help-card` items cannot point to one question (no anchor or id-based URL is documented). See 1.6. **P3**
- An error text for a failed FAQ request is missing (the website shows its bundled "No questions" text). **P3**

---

## 6. Legal pages (`privacy`, `terms`)

Work as documented, including `toc`, `lastUpdatedDate` and all block kinds. Content to fill:

- Privacy, section "Who we are": the paragraph still has placeholders `CR No.: ————` and `National address: ————`. **P1** (legal)

---

## 7. General

- **CORS:** the API echoes any `Origin` with `Access-Control-Allow-Credentials: true`. Please limit allowed origins to the real website domains in production. **P2**
- **Accept-Language on errors:** please confirm 404 / 429 messages are translated for `ar` (only `en` was checked for 400 / 404).

---

## Summary checklist

- [ ] Add `contact-form` section (both languages) with the keys in 1.1 (this also turns on `CONTACT_INVALID_TOPIC`)
- [ ] Confirm test message `253806883658272768` was deleted
- [x] Translated, per-field validation messages for `POST /contact`
- [ ] Footer `logo`: white variant, SVG or 3× PNG (the current `logo.png` is lime-only, 150×29)
- [ ] Fill `crNumber`, `vatNumber`, and the CR / national address in the privacy page
- [x] Footer column links
- [ ] Fill the other empty links: store URLs (footer + app-download), `captain-plans.ctaUrl`, contact cards, FAQ shortcuts
- [x] Credit card logo per language
- [ ] Class images for Lite / Droobna / Standard
- [ ] Plain, same-size, per-language screens for `steps-showcase`
- [ ] 796×742 per-language images for `captain-plans`
- [ ] Store badge caption text, sending / success / error / 429 texts
- [ ] Header / navigation, 404 page, home section nav labels (optional)
- [ ] SEO fields per page
- [ ] Restrict CORS origins in production
