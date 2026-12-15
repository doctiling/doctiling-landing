// doctiling-landing#61: the page is exactly today's page unless the host hands it the month's prices; with
// them, every peso amount comes from that payload and no sentence promises a fixed peso price.
import { describe, it, expect, vi } from 'vitest';
import type { ReactElement } from 'react';
import { fireEvent } from '@testing-library/react';
import { renderWithHost } from './helpers/host';
import { FIXED_LIST, MONTH_PRICES } from './helpers/month-prices';
import { activeMonthPrices, amountText, type MonthPrices } from '../src/month-prices';
import { landingHomeJsonLd } from '../src/seo';
import { buildSearchIndex } from '../src/search';
import type { LandingLocale } from '../src/i18n';

class ObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}
vi.stubGlobal('ResizeObserver', ObserverMock);
vi.stubGlobal('IntersectionObserver', ObserverMock);
vi.mock('../src/components/DemoRequestForm', () => ({ DemoRequestForm: () => <div data-testid="demo-form" /> }));
vi.mock('@doctiling/ui/molecules/dropdown-menu', () => ({
  DropdownMenu: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  DropdownMenuTrigger: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  DropdownMenuContent: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  DropdownMenuItem: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

import PricingPage from '../src/components/PricingPageClient';
import FaqPage from '../src/components/FaqPageClient';
import ComparePage from '../src/components/ComparePageClient';
import { QuoteRequestForm } from '../src/components/QuoteRequestForm';

// A view: the page, the answer the FAQ opens on arrival (`/faq#<key>`) and whether the year is chosen on the plans.
const PAGES: Record<string, { ui: () => ReactElement; hash?: string; annual?: boolean }> = {
  pricing: { ui: () => <PricingPage /> },
  'pricing, by year': { ui: () => <PricingPage />, annual: true },
  'faq#pricing': { ui: () => <FaqPage />, hash: '#pricing' },
  'faq#queries': { ui: () => <FaqPage />, hash: '#queries' },
  compare: { ui: () => <ComparePage slug="notion-ai" /> },
  quote: { ui: () => <QuoteRequestForm /> },
};
const LOCALES: LandingLocale[] = ['es', 'en'];

/** What a visitor reads, with the real dictionary of the locale (not the key echo). */
function read(page: keyof typeof PAGES, locale: LandingLocale, monthPrices?: MonthPrices | null): string {
  const view = PAGES[page];
  window.location.hash = view.hash ?? '';
  const { container, unmount } = renderWithHost(view.ui(), {
    locale,
    t: undefined,
    submitQuoteRequest: vi.fn(async () => ({ ok: true })),
    ...(monthPrices === undefined ? {} : { monthPrices }),
  });
  if (view.annual) fireEvent.click(container.querySelector('[data-cycle="annual"]')!);
  // Every panel counts, the hidden ones too: both audiences' prices are in the document.
  const text = container.textContent ?? '';
  unmount();
  return text;
}

describe('without the month’s prices the page is today’s page', () => {
  it.each(LOCALES.flatMap((l) => Object.keys(PAGES).map((p) => [p, l] as const)))('%s (%s): absent, null and a fixed list read the same', (page, locale) => {
    const today = read(page, locale);
    expect(today.length).toBeGreaterThan(200);
    expect(read(page, locale, null)).toBe(today);
    expect(read(page, locale, FIXED_LIST)).toBe(today);
    // A payload the page cannot read is no payload.
    expect(read(page, locale, { ...MONTH_PRICES, planes: [] })).toBe(today);
    expect(read(page, locale, { ...MONTH_PRICES, recargas: MONTH_PRICES.recargas.slice(0, 2) })).toBe(today);
  });

  it('today’s page still carries today’s hand-written amounts and promise', () => {
    expect(read('pricing', 'es')).toContain('$91.000');
    expect(read('pricing', 'es')).toContain('No depende del dólar.');
    expect(read('pricing', 'en')).toContain('billed as COP 91,000');
    expect(read('pricing', 'en')).toContain('the peso price does not follow the dollar');
    expect(read('pricing', 'es')).not.toContain('Precios de enero de 2027');
  });
});

describe('activeMonthPrices', () => {
  it('is the payload only when it names a month and carries every amount the page shows', () => {
    expect(activeMonthPrices(MONTH_PRICES)).toBe(MONTH_PRICES);
    expect(activeMonthPrices(undefined)).toBeNull();
    expect(activeMonthPrices(null)).toBeNull();
    expect(activeMonthPrices(FIXED_LIST)).toBeNull();
    expect(activeMonthPrices({ ...MONTH_PRICES, vigente_hasta: null })).toBeNull();
    expect(activeMonthPrices({ ...MONTH_PRICES, tasa_comercial: null })).toBeNull();
    expect(activeMonthPrices({ ...MONTH_PRICES, planes: MONTH_PRICES.planes.slice(1) })).toBeNull();
    expect(activeMonthPrices({ ...MONTH_PRICES, estudio: { cop: 1 } } as unknown as MonthPrices)).toBeNull();
    expect(activeMonthPrices({ mes: '2027-01' } as unknown as MonthPrices)).toBeNull();
  });
});

// Today's hand-written amounts: none may survive next to the month's prices.
const STALE_ES = ['$91.000', '$268.000', '$763.000', '$910.000', '$49.000', '$77.900', '$254.900', '$749.900', '$779.000', '$311.600', '$615.500',
  '$20.000', '$90.000', '$225.000', '$450.000', '$9.800', '$29.400', '$71.900', '$13.100', '$68.100', '$225.500', '$678.000'];
const STALE_EN = ['91,000', '268,000', '763,000', '910,000', '49,000', '77,900', '254,900', '749,900', '779,000', '311,600', '615,500',
  '20,000', '90,000', '225,000', '450,000', '9,800', '29,400', '71,900', '13,100', '68,100', '225,500', '678,000', '3,270'];

describe('with the month’s prices (es)', () => {
  const pricing = () => read('pricing', 'es', MONTH_PRICES);

  it('says which month the prices are of, until when they hold and the rate', () => {
    expect(pricing()).toContain('Precios de enero de 2027: valen hasta el 31 de enero de 2027. Tasa del mes: $4.080 pesos por dólar.');
  });

  it('every peso amount is the payload’s text', () => {
    const text = pricing();
    for (const stale of STALE_ES) expect(text, stale).not.toContain(stale);
    for (const fresh of ['Desde $95.800', '$95.800', '$279.400', '$797.600', '$52.300', '$81.600', '$265.200', '$783.400',
      '$21.000', '$94.000', '$235.000', '$470.000', '$10.200 · $30.600 · $75.500', '$14.200', '$71.400, $236.600 o $710.900']) {
      expect(text, fresh).toContain(fresh);
    }
  });

  it('a year is the months paid times the month’s price, written out and never multiplied here', () => {
    const text = read('pricing, by year', 'es', MONTH_PRICES);
    for (const stale of STALE_ES) expect(text, stale).not.toContain(stale);
    expect(text).toContain('10 × $95.800');
    expect(text).toContain('10 × $81.600');
    expect(text).not.toContain('$958.000');
    expect(text).not.toContain('$816.000');
  });

  it('promises a price fixed for the month, not a fixed peso price', () => {
    const text = pricing();
    expect(text).not.toContain('No depende del dólar');
    expect(text).not.toContain('Precio fijo en pesos');
    expect(text).not.toContain('el precio es fijo');
    expect(text).toContain('Pagas en pesos colombianos. El precio se fija el primer día de cada mes y no cambia durante ese mes.');
  });

  it('the FAQ, the comparison and the quote form quote the same month', () => {
    const faq = read('faq#pricing', 'es', MONTH_PRICES);
    for (const stale of STALE_ES) expect(faq, stale).not.toContain(stale);
    expect(faq).not.toContain('Son precios fijos en pesos colombianos');
    expect(faq).toContain('Son los precios en pesos del mes en curso, sin impuestos; se actualizan el primer día de cada mes con la tasa del mes.');
    expect(faq).toContain('$95.800 al mes en el plan Básico');
    const queries = read('faq#queries', 'es', MONTH_PRICES);
    expect(queries).toContain('recargas desde $21.000');
    const compare = read('compare', 'es', MONTH_PRICES);
    for (const stale of STALE_ES) expect(compare, stale).not.toContain(stale);
    expect(compare).toContain('desde $95.800 COP al mes');
    const quote = read('quote', 'es', MONTH_PRICES);
    for (const stale of STALE_ES) expect(quote, stale).not.toContain(stale);
    expect(quote).toContain('$81.600');
  });
});

describe('with the month’s prices (en)', () => {
  const pricing = () => read('pricing', 'en', MONTH_PRICES);

  it('says which month the prices are of, until when they hold and the rate', () => {
    expect(pricing()).toContain('Prices for January 2027: valid until January 31, 2027. Rate of the month: 4,080 pesos per US dollar.');
  });

  it('prices are the month’s pesos; no hand-written peso amount and no dollar figure is left', () => {
    const text = pricing();
    for (const stale of STALE_EN) expect(text, stale).not.toContain(stale);
    expect(text).not.toMatch(/≈|USD/);
    expect(text).not.toContain('billed as');
    for (const fresh of ['From COP 95,800', 'COP 279,400', 'COP 797,600', 'COP 52,300', 'COP 81,600', 'COP 265,200', 'COP 783,400',
      'COP 21,000', 'COP 470,000', 'COP 10,200 · COP 30,600 · COP 75,500', 'COP 14,200']) {
      expect(text, fresh).toContain(fresh);
    }
    const year = read('pricing, by year', 'en', MONTH_PRICES);
    for (const stale of STALE_EN) expect(year, stale).not.toContain(stale);
    expect(year).not.toMatch(/≈|USD/);
    expect(year).toContain('10 × COP 95,800');
    expect(read('faq#queries', 'en', MONTH_PRICES)).toContain('you top up from COP 21,000;');
  });

  it('promises a price fixed for the month, not a fixed peso price', () => {
    const text = pricing();
    expect(text).not.toContain('does not follow the dollar');
    expect(text).not.toContain('Fixed price in pesos');
    expect(text).not.toContain('the price is fixed');
    expect(text).toContain('You pay in Colombian pesos. The price is set on the first day of each month and does not change during that month.');
  });

  it('the FAQ and the comparison quote the same month', () => {
    const faq = read('faq#pricing', 'en', MONTH_PRICES);
    for (const stale of STALE_EN) expect(faq, stale).not.toContain(stale);
    expect(faq).not.toContain('at fixed prices');
    expect(faq).toContain('These are the peso prices of the current month, before taxes; they are updated on the first day of each month with the rate of the month.');
    const compare = read('compare', 'en', MONTH_PRICES);
    for (const stale of STALE_EN) expect(compare, stale).not.toContain(stale);
    expect(compare).toContain('from COP 95,800 a month');
  });
});

// Billing adds the totals of the annual payment (doctiling-billing#143). With them the year shows the total;
// without them (today's payload) it keeps the months paid and the month's price.
describe('yearly prices', () => {
  const withTotals: MonthPrices = {
    ...MONTH_PRICES,
    estudio_anual: { cop: 523000, texto: '$523.000' },
    planes: MONTH_PRICES.planes.map((p, i) => ({
      ...p,
      empresa_anual: { cop: [816000, 2652000, 7834000][i], texto: ['$816.000', '$2.652.000', '$7.834.000'][i] },
      persona_anual: { cop: [958000, 2794000, 7976000][i], texto: ['$958.000', '$2.794.000', '$7.976.000'][i] },
      con_tu_ia_anual: { cop: [102000, 306000, 755000][i], texto: ['$102.000', '$306.000', '$755.000'][i] },
    })),
  };

  it('shows billing’s yearly totals when the payload carries them', () => {
    const es = read('pricing, by year', 'es', withTotals);
    for (const total of ['$958.000', '$2.794.000', '$7.976.000', '$816.000', '$2.652.000', '$7.834.000']) expect(es, total).toContain(total);
    expect(es).not.toContain('10 ×');
    const en = read('pricing, by year', 'en', withTotals);
    for (const total of ['COP 958,000', 'COP 7,976,000', 'COP 816,000', 'COP 7,834,000']) expect(en, total).toContain(total);
    expect(en).not.toContain('10 ×');
  });

  it('falls back to the months paid and the month’s price for an audience whose totals are missing', () => {
    const partial: MonthPrices = { ...withTotals, planes: withTotals.planes.map(({ persona_anual: _gone, ...p }) => p) };
    const es = read('pricing, by year', 'es', partial);
    expect(es).toContain('10 × $95.800');
    expect(es).toContain('$816.000');
    expect(es).not.toContain('10 × $81.600');
    expect(read('pricing, by year', 'es', MONTH_PRICES)).toContain('10 × $81.600');
  });

  // What stands over the plans of an audience: the figure and the line under it.
  function header(audience: 'personal' | 'gold', locale: LandingLocale, monthPrices: MonthPrices | undefined, annual: boolean): [string, string] {
    window.location.hash = '';
    const { container, unmount } = renderWithHost(<PricingPage />, { locale, t: undefined, ...(monthPrices ? { monthPrices } : {}) });
    if (annual) fireEvent.click(container.querySelector('[data-cycle="annual"]')!);
    const price = container.querySelector(`[data-audience="${audience}"] article p.text-4xl`)!;
    const out: [string, string] = [price.textContent ?? '', price.nextElementSibling?.textContent ?? ''];
    unmount();
    return out;
  }

  it('by year, the figure over the plans is a year too: the total of the cheapest plan, and the studio’s year', () => {
    expect(header('personal', 'es', withTotals, true)).toEqual(['Desde $958.000', 'al año, todo incluido']);
    expect(header('personal', 'en', withTotals, true)).toEqual(['From COP 958,000', 'a year, all included']);
    expect(header('gold', 'es', withTotals, true)).toEqual(['$523.000', 'al año por estudio, más el plan de cada persona']);
    expect(header('gold', 'en', withTotals, true)).toEqual(['COP 523,000', 'a year per studio, plus each person’s plan']);
    // By month, the month's figure, as before.
    expect(header('personal', 'es', withTotals, false)).toEqual(['Desde $95.800', 'al mes, todo incluido']);
    expect(header('gold', 'en', withTotals, false)).toEqual(['COP 52,300', 'a month per studio, plus each person’s plan']);
  });

  it('by year without a total, the figure over the plans stays the month’s and says so', () => {
    expect(header('personal', 'es', MONTH_PRICES, true)).toEqual(['Desde $95.800', 'al mes, todo incluido']);
    expect(header('gold', 'es', MONTH_PRICES, true)).toEqual(['$52.300', 'al mes por estudio, más el plan de cada persona']);
    // Each audience on its own: the people's totals without the studio's year.
    const { estudio_anual: _gone, ...noStudioYear } = withTotals;
    expect(header('personal', 'es', noStudioYear, true)).toEqual(['Desde $958.000', 'al año, todo incluido']);
    expect(header('gold', 'es', noStudioYear, true)).toEqual(['$52.300', 'al mes por estudio, más el plan de cada persona']);
  });

  it('without the month’s prices the figure over the plans is today’s, by month and by year', () => {
    for (const annual of [false, true]) {
      expect(header('personal', 'es', undefined, annual)).toEqual(['Desde $91.000', 'al mes, todo incluido']);
      expect(header('gold', 'es', undefined, annual)).toEqual(['$49.000', 'al mes por estudio, más el plan de cada persona']);
    }
  });

  it('the monthly view is the same with and without the totals', () => {
    expect(read('pricing', 'es', withTotals)).toBe(read('pricing', 'es', MONTH_PRICES));
    expect(read('pricing', 'en', withTotals)).toBe(read('pricing', 'en', MONTH_PRICES));
  });
});

describe('amountText: how an amount reads in each language', () => {
  it('Spanish is the text billing wrote; English formats the same number, never another one', () => {
    expect(amountText({ cop: 95800, texto: '$95.800' }, 'es')).toBe('$95.800');
    expect(amountText({ cop: 95800, texto: '$95.800' }, 'en')).toBe('COP 95,800');
    expect(amountText({ cop: 7976000, texto: '$7.976.000' }, 'en')).toBe('COP 7,976,000');
    // Spanish trusts the text even when it is not the number's usual format.
    expect(amountText({ cop: 95800, texto: '95.800 pesos' }, 'es')).toBe('95.800 pesos');
  });
});

// The structured FAQ search engines read, and the home composer's search, quote the same month as the page.
describe('FAQ JSON-LD and site search', () => {
  const ctx = { siteUrl: 'https://www.example.com' };
  const answers = (jsonLd: Record<string, unknown>) =>
    JSON.stringify((jsonLd['@graph'] as { '@type': string }[]).find((n) => n['@type'] === 'FAQPage'));

  it.each(LOCALES)('JSON-LD (%s): no data is today’s output; a month quotes the month', (locale) => {
    const today = landingHomeJsonLd({ ...ctx, locale });
    expect(landingHomeJsonLd({ ...ctx, locale, monthPrices: null })).toEqual(today);
    expect(landingHomeJsonLd({ ...ctx, locale, monthPrices: FIXED_LIST })).toEqual(today);
    const month = answers(landingHomeJsonLd({ ...ctx, locale, monthPrices: MONTH_PRICES }));
    for (const stale of locale === 'es' ? STALE_ES : STALE_EN) expect(month, stale).not.toContain(stale);
    expect(month).toContain(locale === 'es' ? '$95.800 al mes en el plan Básico' : 'COP 95,800 a month on Basic');
    expect(month).toContain(locale === 'es' ? 'se actualizan el primer día de cada mes' : 'updated on the first day of each month');
    expect(answers(today)).toContain(locale === 'es' ? 'Son precios fijos en pesos colombianos' : 'at fixed prices');
  });

  it.each(LOCALES)('search index (%s): no data is today’s index; a month quotes the month', (locale) => {
    const today = buildSearchIndex(locale);
    expect(buildSearchIndex(locale, null)).toEqual(today);
    const month = JSON.stringify(buildSearchIndex(locale, activeMonthPrices(MONTH_PRICES)));
    for (const stale of locale === 'es' ? STALE_ES : STALE_EN) expect(month, stale).not.toContain(stale);
    expect(month).toContain(locale === 'es' ? '$95.800 al mes en el plan Básico' : 'COP 95,800 a month on Basic');
  });
});
