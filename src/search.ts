import { landingMessages, translate, type LandingLocale, type TranslateFn } from './i18n';
import { withMonthPrices, type ActiveMonthPrices } from './month-prices';
import { USE_CASE_SLUGS } from './use-cases';
import { COMPARE_SLUGS } from './compare';
import { GUIDE_SLUGS } from './guides';
import { FAQ_KEYS } from './components/faq-keys';
import { SEARCH_KEYWORDS } from './search-keywords';
import { MOBILE_APP_ID } from './apps';
import { ACADEMY_PATHWAYS, academyHref } from './academy';
import type { LandingRoutes } from './host';
import { LANDING_COMPARE_SEGMENT, LANDING_GUIDES_SEGMENT, LANDING_HOME_SLUG, LANDING_USE_CASES_SEGMENT } from './routes';

// The home composer's search (doctiling-landing#43): a lexical index over the landing's own
// copy, built in the browser from the dictionaries the package already ships. No request, no
// model: pages and their sections, guides, use cases, comparisons, FAQ answers, the mobile app
// and, when the host names it, the academy. SEARCH_KEYWORDS adds the words visitors use and the
// copy does not; a word nobody wrote falls back to its nearest spelling.

export type SearchKind = 'page' | 'guide' | 'useCase' | 'compare' | 'faq' | 'app' | 'academy';

export interface SearchEntry {
  kind: SearchKind;
  title: string;
  body: string;
  /** Locale-less path, with a hash when the entry is a section of a page. Unique in the index. */
  path: string;
  /** A page the host owns: link it with `href(route)` instead of `path`. */
  route?: keyof LandingRoutes;
  /** A page on another site: link it as is instead of `path`. */
  url?: string;
  /** Search-only words (never rendered). */
  keywords?: string;
}

export interface SearchHit extends SearchEntry {
  score: number;
}

export interface SearchIndexOptions {
  /** `LandingHost.academyUrl`: without it the academy is not in the index. */
  academyUrl?: string;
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

/** Sections worth their own result: [path, title key, body key]. */
const SECTIONS = [
  ['documents#agent-output', 'landing.nav.links.agentOutput', 'landing.agentOutput.lede'],
  ['documents#evidence', 'landing.nav.links.evidence', 'landing.evidence.lede'],
  ['documents#benchmarks', 'landing.benchmarks.title', 'landing.benchmarks.lede'],
  ['connect#sharing', 'landing.nav.links.sharing', 'landing.sharing.lede'],
  ['enterprise#security', 'landing.nav.links.security', 'landing.security.lede'],
  ['pricing#self-host', 'landing.nav.links.selfHost', 'landing.selfHost.lede'],
  ['pricing#top-ups', 'landing.tiers.topups.title', 'landing.tiers.topups.body'],
  ['pricing#demo', 'landing.home.entries.contact.title', 'landing.home.entries.contact.body'],
] as const;

/** Pages the host owns: [route, title key]. */
const HOST_PAGES = [
  ['signin', 'landing.footer.links.signin'],
  ['privacy', 'landing.footer.links.privacy'],
  ['terms', 'landing.footer.links.terms'],
] as const;

/** `monthPrices` (doctiling-landing#61): the host's month, so a FAQ hit quotes the prices the page shows. */
export function buildSearchIndex(locale: LandingLocale, monthPrices: ActiveMonthPrices | null = null, { academyUrl }: SearchIndexOptions = {}): SearchEntry[] {
  const m = landingMessages(locale);
  const lookup: TranslateFn = (key, values) => translate(m, key, values);
  const t = monthPrices ? withMonthPrices(lookup, monthPrices, locale) : lookup;
  const entries: SearchEntry[] = [
    ...PAGES.map(([path, dict]) => ({
      kind: 'page' as const,
      // The pricing hero talks about the balance; its result says what people look for.
      title: path === 'pricing' ? t('landing.nav.links.pricing') : t(`${dict}.hero.title`),
      body: t(`${dict}.hero.lede`),
      path,
    })),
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
    {
      kind: 'app' as const,
      title: t('landing.apps.title'),
      body: t('landing.apps.lede'),
      path: `${LANDING_HOME_SLUG}#${MOBILE_APP_ID}`,
    },
    ...SECTIONS.map(([path, title, body]) => ({ kind: 'page' as const, title: t(title), body: t(body), path })),
    ...HOST_PAGES.map(([route, title]) => ({
      kind: 'page' as const,
      title: t(title),
      body: t(`landing.home.entries.${route}.body`),
      path: route,
      route,
    })),
    ...(academyUrl
      ? [
          {
            kind: 'academy' as const,
            title: t('landing.academy.name'),
            body: t('landing.academy.home'),
            path: 'academy',
            url: academyHref(academyUrl, '', 'search'),
          },
          ...ACADEMY_PATHWAYS.map(({ id, title }) => ({
            kind: 'academy' as const,
            title,
            body: t('landing.academy.name'),
            path: `academy/${id}`,
            url: academyHref(academyUrl, `/rutas/${id}`, 'search'),
          })),
        ]
      : []),
  ];
  return entries.map((e) => (SEARCH_KEYWORDS[e.path] ? { ...e, keywords: SEARCH_KEYWORDS[e.path] } : e));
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
  'puedo', 'quiero', 'donde', 'tus', 'can', 'where', 'you', 'your',
].map(normalize));

export function tokens(text: string): string[] {
  return normalize(text)
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 1 && !STOPWORDS.has(w));
}

/** Folds a plural onto its singular ("precios" = "precio", "planes" = "plan"); both sides go through it. */
function stem(word: string): string {
  if (word.length > 5 && /[lnrd]es$/.test(word)) return word.slice(0, -2);
  if (word.length > 3 && word.endsWith('s') && !word.endsWith('ss')) return word.slice(0, -1);
  return word;
}

const stems = (text: string) => tokens(text).map(stem);

/** One typo apart: a letter changed, missing, extra or swapped with its neighbour. */
function oneTypo(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i += 1;
  const restA = a.slice(i);
  const restB = b.slice(i);
  return (
    restA.slice(1) === restB.slice(1) ||
    restA.slice(1) === restB ||
    restA === restB.slice(1) ||
    (restA[0] === restB[1] && restA[1] === restB[0] && restA.slice(2) === restB.slice(2))
  );
}

/** Below this length a one-letter difference is usually another word, not a typo. */
const TYPO_MIN = 5;
/** Hits far below the best one are noise: the word only happens to appear in their text. */
const NOISE = 0.2;

// Weight of a match per field: [whole word, prefix, typo].
const FIELDS = [
  ['title', 6, 4, 2.5],
  ['keywords', 5, 3.5, 2],
  ['body', 2, 1, 0],
] as const;

type Prepared = Record<(typeof FIELDS)[number][0], string[]>;
const prepared = new WeakMap<SearchEntry, Prepared>();

function prepare(entry: SearchEntry): Prepared {
  let p = prepared.get(entry);
  if (!p) {
    p = { title: stems(entry.title), keywords: stems(entry.keywords ?? ''), body: stems(entry.body) };
    prepared.set(entry, p);
  }
  return p;
}

function weigh(entry: SearchEntry, word: string, typos: boolean): number {
  const p = prepare(entry);
  let best = 0;
  for (const [field, exact, prefix, typo] of FIELDS) {
    for (const c of p[field]) {
      if (typos) {
        if (oneTypo(word, c)) best = Math.max(best, typo);
      } else if (c === word) best = Math.max(best, exact);
      else if (c.startsWith(word)) best = Math.max(best, prefix);
    }
  }
  return best;
}

/**
 * Ranks entries for a query. A word in the title weighs more than one in the keywords, and that
 * more than one in the body; a whole word more than a prefix; a rare word more than one half the
 * site uses. A word found nowhere is retried allowing one typo. Entries that cover more of the
 * query rank higher, and those far below the best are left out.
 */
export function searchEntries(entries: readonly SearchEntry[], query: string, limit = 6): SearchHit[] {
  const words = [...new Set(stems(query))];
  if (words.length === 0) return [];
  const scores = entries.map(() => 0);
  const covered = entries.map(() => 0);
  for (const word of words) {
    let weights = entries.map((e) => weigh(e, word, false));
    if (word.length >= TYPO_MIN && weights.every((w) => w === 0)) weights = entries.map((e) => weigh(e, word, true));
    const found = weights.filter((w) => w > 0).length;
    if (found === 0) continue;
    const rarity = Math.log(1 + entries.length / found);
    weights.forEach((w, i) => {
      if (w === 0) return;
      scores[i] += w * rarity;
      covered[i] += 1;
    });
  }
  const hits = entries
    .map((entry, i) => ({ ...entry, score: scores[i] * (covered[i] / words.length) }))
    .filter((h) => h.score > 0)
    .sort((a, b) => b.score - a.score);
  return hits.filter((h) => h.score >= hits[0].score * NOISE).slice(0, limit);
}

export interface TextPart {
  text: string;
  hit: boolean;
}

/** The text cut into parts, marking the words the query matched (whole or by prefix). */
export function highlight(text: string, query: string): TextPart[] {
  const words = stems(query);
  const parts: TextPart[] = [];
  for (const piece of text.split(/([\p{L}\p{N}]+)/u)) {
    if (!piece) continue;
    const folded = stem(normalize(piece));
    const hit = words.some((w) => folded.startsWith(w));
    const last = parts[parts.length - 1];
    if (last && last.hit === hit) last.text += piece;
    else parts.push({ text: piece, hit });
  }
  return parts;
}

/** Highlighted body for one line: when the first match is far in, it starts shortly before it. */
export function snippet(body: string, query: string, lead = 40): TextPart[] {
  const parts = highlight(body, query);
  const first = parts.findIndex((p) => p.hit);
  if (first <= 0 || parts[first - 1].text.length <= lead * 1.5) return parts;
  const before = parts[first - 1].text;
  const cut = before.indexOf(' ', before.length - lead);
  return [{ text: `…${before.slice(cut === -1 ? before.length - lead : cut + 1)}`, hit: false }, ...parts.slice(first)];
}
