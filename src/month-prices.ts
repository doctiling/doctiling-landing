// The month's prices in pesos (doctiling-landing#61). The billing service publishes them without a credential
// (`GET /public/prices`); the host reads that route and hands the answer over through `LandingHost.monthPrices`.
// The landing never fetches and never does arithmetic on money: it shows the amounts it is given.
//
// Without a payload, with `mes: null` (a fixed list, before the first month) or with a payload it cannot read, the
// page is the hand-written one, untouched. With a month, every key below is answered from the payload, and the
// sentences that promise a fixed peso price give way to their `landing.month.*` alternatives.

import type { LandingLocale, TranslateFn } from './i18n';

/** An amount in pesos: the number, and the text a person reads («$97.200»). */
export interface PriceAmount {
  cop: number;
  texto: string;
}

export interface MonthPlanPrices {
  plan: 'basico' | 'avanzado' | 'maximo' | (string & {});
  /** Per person, in a company. */
  empresa: PriceAmount;
  /** A person on their own: account base + plan. */
  persona: PriceAmount;
  saldo_ia: PriceAmount;
  /** Per person, when the company brings its own AI. */
  con_tu_ia: PriceAmount;
  /** The annual payment of each (doctiling-billing#143). Absent on a billing that does not state them yet. */
  empresa_anual?: PriceAmount;
  persona_anual?: PriceAmount;
  /** Not shown: the page has no yearly price for a company with its own AI. */
  con_tu_ia_anual?: PriceAmount;
  consultas_ref: number;
  almacenamiento_gb: string;
  /** The list the pesos come from. Not shown yet. */
  referencia_usd?: unknown;
}

/** The body of `GET /public/prices`, as the billing service writes it. */
export interface MonthPrices {
  currency: string;
  lista: string;
  /** `YYYY-MM`; null while the list is fixed (no month's prices yet). */
  mes: string | null;
  /** `YYYY-MM-DD`: the last day these prices hold. */
  vigente_hasta: string | null;
  tasa_comercial: { valor: string | number; texto: string } | null;
  nota: string | null;
  estudio: PriceAmount;
  /** The studio base paid by the year: what stands over a company's plans when the year is chosen. */
  estudio_anual?: PriceAmount;
  base_persona: PriceAmount;
  planes: MonthPlanPrices[];
  con_tu_ia_y_base_de_datos: PriceAmount;
  gb_adicional: PriceAmount;
  recargas: PriceAmount[];
  anual: { paga_meses: number; cubre_meses: number };
}

export type ActiveMonthPrices = MonthPrices & {
  mes: string;
  vigente_hasta: string;
  tasa_comercial: { valor: string | number; texto: string };
};

const PLANS = ['basico', 'avanzado', 'maximo'] as const;
const TIER = { basico: 'basic', avanzado: 'advanced', maximo: 'max' } as const;
const PACKS = ['p50', 'p200', 'p500', 'p1000'] as const;

const isAmount = (a: unknown): a is PriceAmount =>
  !!a && typeof a === 'object' && Number.isFinite((a as PriceAmount).cop) && typeof (a as PriceAmount).texto === 'string' && (a as PriceAmount).texto !== '';

const text = (v: unknown): v is string => typeof v === 'string' && v.trim() !== '';

/** The payload, only when it names a month and carries every amount the page shows; null otherwise. */
export function activeMonthPrices(prices: MonthPrices | null | undefined): ActiveMonthPrices | null {
  if (!prices || typeof prices !== 'object') return null;
  if (!text(prices.mes) || !text(prices.vigente_hasta) || !prices.tasa_comercial || !text(prices.tasa_comercial.texto)) return null;
  const plans = Array.isArray(prices.planes) ? prices.planes : [];
  const complete = PLANS.every((name) => {
    const p = plans.find((x) => x?.plan === name);
    return !!p && [p.empresa, p.persona, p.saldo_ia, p.con_tu_ia].every(isAmount);
  });
  if (!complete) return null;
  if (![prices.estudio, prices.base_persona, prices.con_tu_ia_y_base_de_datos].every(isAmount)) return null;
  if (!Array.isArray(prices.recargas) || prices.recargas.length < PACKS.length || !prices.recargas.slice(0, PACKS.length).every(isAmount)) return null;
  if (!Number.isInteger(prices.anual?.paga_meses)) return null;
  return prices as ActiveMonthPrices;
}

/** `2027-01` as «enero de 2027» / «January 2027»; the raw text if it is not a month. */
function monthName(period: string, locale: LandingLocale): string {
  const m = /^(\d{4})-(\d{2})$/.exec(period);
  if (!m) return period;
  return new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(+m[1], +m[2] - 1, 15)));
}

/** `2027-01-31` as «31 de enero de 2027» / «January 31, 2027»; the raw text if it is not a date. */
function dayName(day: string, locale: LandingLocale): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day);
  if (!m) return day;
  return new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], 12)));
}

/**
 * How an amount reads. Spanish shows the text billing wrote («$97.200»). English writes the same number the way
 * the English copy already writes pesos («COP 97,200»): a format of the number given, never a conversion.
 */
export function amountText(a: PriceAmount, locale: LandingLocale): string {
  return locale === 'en' ? `COP ${new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(a.cop)}` : a.texto;
}

function rateText(rate: ActiveMonthPrices['tasa_comercial'], locale: LandingLocale): string {
  const n = Number(rate.valor);
  if (locale !== 'en' || !Number.isFinite(n)) return rate.texto;
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(n);
}

/** What the month line says: «Precios de {month}: valen hasta el {until}. Tasa del mes: {rate} pesos por dólar.» */
export function monthLineValues(prices: ActiveMonthPrices, locale: LandingLocale): { month: string; until: string; rate: string } {
  return { month: monthName(prices.mes, locale), until: dayName(prices.vigente_hasta, locale), rate: rateText(prices.tasa_comercial, locale) };
}

type Alternative = { key: string; values?: Record<string, string | number> };

/**
 * The keys the month's prices answer. `text`: the amount itself. `alt`: another key of the dictionary
 * (`landing.month.*`), with the amounts it interpolates.
 */
function overrides(prices: ActiveMonthPrices, locale: LandingLocale): { text: Record<string, string>; alt: Record<string, Alternative> } {
  const amt = (a: PriceAmount) => amountText(a, locale);
  const plan = (name: (typeof PLANS)[number]) => prices.planes.find((p) => p.plan === name)!;
  const months = prices.anual.paga_meses;
  const studio = amt(prices.estudio);
  const of = (field: 'empresa' | 'persona' | 'saldo_ia' | 'con_tu_ia') => ({
    basic: amt(plan('basico')[field]),
    advanced: amt(plan('avanzado')[field]),
    max: amt(plan('maximo')[field]),
  });
  const person = of('persona');
  const company = of('empresa');
  const balance = of('saldo_ia');
  const ownAi = of('con_tu_ia');
  const topups = prices.recargas.slice(0, PACKS.length).map(amt);
  // The yearly totals of an audience, only when every plan carries one.
  const totals = (field: 'empresa_anual' | 'persona_anual') => {
    const [basic, advanced, max] = PLANS.map((name) => plan(name)[field]);
    return isAmount(basic) && isAmount(advanced) && isAmount(max) ? { basic: amt(basic), advanced: amt(advanced), max: amt(max) } : null;
  };
  const yearly = { personal: totals('persona_anual'), gold: totals('empresa_anual') };

  const out: Record<string, string> = {
    'landing.tiers.items.gold.price': studio,
    'landing.tiers.byo.items.ai.price': [ownAi.basic, ownAi.advanced, ownAi.max].join(' · '),
    'landing.tiers.byo.items.db.price': amt(prices.con_tu_ia_y_base_de_datos),
  };
  const alt: Record<string, Alternative> = {
    'landing.tiers.body': { key: 'landing.month.tiersBody' },
    'landing.tiers.items.personal.price': { key: 'landing.month.from', values: { amount: person.basic } },
    'landing.tiers.items.personal.priceNote': { key: 'landing.month.personalPriceNote' },
    'landing.tiers.items.gold.priceNote': { key: 'landing.month.goldPriceNote' },
    'landing.tiers.items.gold.note': { key: 'landing.month.goldNote', values: { studio, basic: company.basic, advanced: company.advanced } },
    'landing.tiers.topups.note': { key: 'landing.month.topupsNote', values: { t1: topups[0], t2: topups[1], t3: topups[2], t4: topups[3] } },
    'landing.tiers.byo.items.ai.body': { key: 'landing.month.byoAiBody' },
    'landing.tiers.byo.items.db.body': { key: 'landing.month.byoDbBody' },
    'landing.tiers.byo.note': { key: 'landing.month.byoNote', values: { studio } },
    'landing.tiers.billing.items.fixed.title': { key: 'landing.month.fixedTitle' },
    'landing.tiers.billing.items.fixed.body': { key: 'landing.month.fixedBody' },
    'landing.tiers.billing.items.ownAi.body': { key: 'landing.month.ownAiBody', values: ownAi },
    'landing.tiers.disclaimers.items.d1': { key: 'landing.month.d1' },
    'landing.tiers.disclaimers.items.d5': { key: 'landing.month.d5', values: { studio } },
    'landing.tiers.disclaimers.items.d10': { key: 'landing.month.d10', values: { base: amt(prices.base_persona) } },
    'landing.tiers.disclaimers.items.d11': { key: 'landing.month.d11', values: balance },
    'landing.faq.items.pricing.a': {
      key: 'landing.month.faqPricing',
      values: {
        pBasic: person.basic, pAdvanced: person.advanced, pMax: person.max,
        studio,
        cBasic: company.basic, cAdvanced: company.advanced, cMax: company.max,
        aiBasic: balance.basic, aiAdvanced: balance.advanced, aiMax: balance.max,
        topup: topups[0],
        ownBasic: ownAi.basic, ownAdvanced: ownAi.advanced, ownMax: ownAi.max,
      },
    },
    'landing.faq.items.queries.a': { key: 'landing.month.faqQueries', values: { topup: topups[0] } },
    'comparePage.doctiling.pricing': {
      key: 'landing.month.compare',
      values: { pBasic: person.basic, studio, cBasic: company.basic, ownBasic: ownAi.basic },
    },
  };
  // What stands over the plans of an audience when the year is chosen (`TiersSection` asks these two keys only
  // with the month's prices): the year's total where billing states one, with a line that says it is a year.
  // Where it states none, the month's figure and its line, which says it is a month.
  const head = 'landing.tiers.items';
  if (yearly.personal) {
    alt[`${head}.personal.priceYear`] = { key: 'landing.month.from', values: { amount: yearly.personal.basic } };
    alt[`${head}.personal.priceNoteYear`] = { key: 'landing.month.personalPriceNoteYear' };
  } else {
    alt[`${head}.personal.priceYear`] = alt[`${head}.personal.price`];
    alt[`${head}.personal.priceNoteYear`] = alt[`${head}.personal.priceNote`];
  }
  if (isAmount(prices.estudio_anual)) {
    out[`${head}.gold.priceYear`] = amt(prices.estudio_anual);
    alt[`${head}.gold.priceNoteYear`] = { key: 'landing.month.goldPriceNoteYear' };
  } else {
    out[`${head}.gold.priceYear`] = studio;
    alt[`${head}.gold.priceNoteYear`] = alt[`${head}.gold.priceNote`];
  }
  for (const name of PLANS) {
    const tier = TIER[name];
    for (const [audience, prices_] of [['personal', person], ['gold', company]] as const) {
      const base = `landing.tiers.items.${audience}`;
      out[`${base}.prices.${tier}`] = prices_[tier];
      // A year: the total billing states. Where it states none yet, the months paid and the month's price,
      // written out — this page never multiplies.
      const year = yearly[audience]?.[tier];
      if (year) out[`${base}.pricesYear.${tier}`] = year;
      else alt[`${base}.pricesYear.${tier}`] = { key: 'landing.month.year', values: { months, amount: prices_[tier] } };
      // The price is already the peso charge: no second line.
      out[`${base}.billed.${tier}`] = '';
      out[`${base}.billedYear.${tier}`] = '';
    }
  }
  PACKS.forEach((pack, i) => {
    out[`landing.tiers.topups.packs.${pack}.price`] = topups[i];
  });
  return { text: out, alt };
}

/** `t`, answering the price keys from the month's prices. */
export function withMonthPrices(t: TranslateFn, prices: ActiveMonthPrices, locale: LandingLocale): TranslateFn {
  const { text: direct, alt } = overrides(prices, locale);
  return (key, values) => {
    if (key in direct) return direct[key];
    const other = alt[key];
    return other ? t(other.key, { ...other.values, ...values }) : t(key, values);
  };
}
