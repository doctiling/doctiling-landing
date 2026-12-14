import { landingMessages, translate, type LandingLocale, type TranslateFn } from './i18n';
import { withMonthPrices, type ActiveMonthPrices } from './month-prices';
import { USE_CASE_SLUGS } from './use-cases';
import { COMPARE_SLUGS } from './compare';
import { GUIDE_SLUGS } from './guides';
import { FAQ_KEYS } from './components/faq-keys';
import { LANDING_COMPARE_SEGMENT, LANDING_GUIDES_SEGMENT, LANDING_USE_CASES_SEGMENT } from './routes';

// The home composer's search (doctiling-landing#43): a lexical index over the landing's own
// copy, built in the browser from the dictionaries the package already ships. No request, no
// model: titles and ledes of the pages, guides, use cases, comparisons and FAQ answers.

export type SearchKind = 'page' | 'guide' | 'useCase' | 'compare' | 'faq';

export interface SearchEntry {
  kind: SearchKind;
  title: string;
  body: string;
  /** Locale-less path, with a hash when the entry is a section of a page. */
  path: string;
}

export interface SearchHit extends SearchEntry {
  score: number;
}

/** Pages with their own hero copy: `{dict}.hero.{title,lede}`. */
const PAGES = [
  ['product', 'productPage'],
  ['enterprise', 'enterprisePage'],
  ['documents', 'documentsPage'],
  ['connect', 'connectPage'],
  ['verticals', 'verticalsPage'],
  ['pricing', 'pricingPage'],
  ['faq', 'faqPage'],
] as const;

/** `monthPrices` (doctiling-landing#61): the host's month, so a FAQ hit quotes the prices the page shows. */
export function buildSearchIndex(locale: LandingLocale, monthPrices: ActiveMonthPrices | null = null): SearchEntry[] {
  const m = landingMessages(locale);
  const lookup: TranslateFn = (key, values) => translate(m, key, values);
  const t = monthPrices ? withMonthPrices(lookup, monthPrices, locale) : lookup;
  return [
    ...PAGES.map(([path, dict]) => ({ kind: 'page' as const, title: t(`${dict}.hero.title`), body: t(`${dict}.hero.lede`), path })),
    ...GUIDE_SLUGS.map((s) => ({
      kind: 'guide' as const,
      title: t(`guidesPage.items.${s}.h1`),
      body: t(`guidesPage.items.${s}.lede`),
      path: `${LANDING_GUIDES_SEGMENT}/${s}`,
    })),
    ...USE_CASE_SLUGS.map((s) => ({
      kind: 'useCase' as const,
      title: t(`useCasesPage.items.${s}.h1`),
      body: t(`useCasesPage.items.${s}.answer`),
      path: `${LANDING_USE_CASES_SEGMENT}/${s}`,
    })),
    ...COMPARE_SLUGS.map((s) => ({
      kind: 'compare' as const,
      title: t(`comparePage.items.${s}.h1`),
      body: t(`comparePage.items.${s}.verdict`),
      path: `${LANDING_COMPARE_SEGMENT}/${s}`,
    })),
    ...FAQ_KEYS.map((k) => ({
      kind: 'faq' as const,
      title: t(`landing.faq.items.${k}.q`),
      body: t(`landing.faq.items.${k}.a`),
      path: `faq#${k}`,
    })),
  ];
}

/** Lowercase, without accents, so "busqueda" finds "búsqueda". */
export function normalize(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

// Words that carry no meaning of their own: "que precio" is about the price, not about "que".
const STOPWORDS = new Set([
  'que', 'de', 'del', 'la', 'las', 'el', 'los', 'lo', 'en', 'un', 'una', 'unos', 'unas', 'para', 'por', 'con', 'sin',
  'es', 'son', 'se', 'su', 'sus', 'al', 'como', 'cual', 'cuál', 'mi', 'me', 'tu', 'yo', 'hay', 'ya', 'o', 'y', 'a',
  'the', 'of', 'to', 'and', 'or', 'in', 'on', 'for', 'with', 'is', 'are', 'it', 'an', 'my', 'how', 'what', 'do', 'does',
].map(normalize));

export function tokens(text: string): string[] {
  return normalize(text)
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 1 && !STOPWORDS.has(w));
}

function matchWeight(word: string, candidates: string[], exact: number, prefix: number): number {
  let best = 0;
  for (const c of candidates) {
    if (c === word) return exact;
    if (c.startsWith(word)) best = prefix;
  }
  return best;
}

/**
 * Ranks entries for a query: a word in the title weighs more than one in the body, a whole
 * word more than a prefix, and an entry that covers more of the query words ranks higher.
 */
export function searchEntries(entries: readonly SearchEntry[], query: string, limit = 6): SearchHit[] {
  const words = tokens(query);
  if (words.length === 0) return [];
  const hits: SearchHit[] = [];
  for (const entry of entries) {
    const title = tokens(entry.title);
    const body = tokens(entry.body);
    let score = 0;
    let covered = 0;
    for (const w of words) {
      const s = Math.max(matchWeight(w, title, 6, 4), matchWeight(w, body, 2, 1));
      if (s > 0) covered += 1;
      score += s;
    }
    if (score > 0) hits.push({ ...entry, score: score * (covered / words.length) });
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, limit);
}
