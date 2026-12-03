/**
 * Design content used while the backend is missing data (or unreachable).
 * Remove a fallback once the CMS provides the data (see docs/BACKEND_CMS_MISSING_DATA.md).
 */
import { faqMock } from "@/lib/api/mocks/faq";
import type { CmsLocale, FaqResult } from "./types";

/** The design's FAQ, in the CMS response shape. `names` are the localized category titles. */
export function designFaq(locale: CmsLocale, names: Record<string, string>): FaqResult {
  return {
    categories: faqMock.categories
      .map((category) => {
        const questions = faqMock.items
          .filter((item) => item.category === category)
          .map((item) => ({
            id: item.id,
            question: item.question[locale],
            answer: item.answer[locale],
          }));
        return {
          id: `design-${category}`,
          name: names[category] ?? category,
          count: questions.length,
          questions,
        };
      })
      .filter((category) => category.count > 0),
  };
}

/** Only used on the design fallback (API down): the live API does the real search. */
export function filterFaq(result: FaqResult, q: string): FaqResult {
  const needle = q.trim().toLowerCase();
  if (!needle) return result;
  return {
    categories: result.categories
      .map((category) => {
        const questions = category.questions.filter((item) =>
          `${item.question} ${item.answer}`.toLowerCase().includes(needle),
        );
        return { ...category, questions, count: questions.length };
      })
      .filter((category) => category.count > 0),
  };
}
