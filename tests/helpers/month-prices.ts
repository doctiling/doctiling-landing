import type { MonthPrices } from '../../src/month-prices';

const money = (cop: number) => ({ cop, texto: `$${new Intl.NumberFormat('es-CO').format(cop)}` });

/** `GET /public/prices` with a month switched on. Made-up amounts, none of them on today's hand-written list. */
export const MONTH_PRICES: MonthPrices = {
  currency: 'COP',
  lista: '2027-01',
  mes: '2027-01',
  vigente_hasta: '2027-01-31',
  tasa_comercial: { valor: '4080.00', texto: '$4.080' },
  nota: 'x',
  estudio: money(52300),
  base_persona: money(14200),
  planes: [
    { plan: 'basico', empresa: money(81600), persona: money(95800), saldo_ia: money(71400), con_tu_ia: money(10200), consultas_ref: 150, almacenamiento_gb: '0.1' },
    { plan: 'avanzado', empresa: money(265200), persona: money(279400), saldo_ia: money(236600), con_tu_ia: money(30600), consultas_ref: 500, almacenamiento_gb: '5' },
    { plan: 'maximo', empresa: money(783400), persona: money(797600), saldo_ia: money(710900), con_tu_ia: money(75500), consultas_ref: 1500, almacenamiento_gb: '15' },
  ],
  con_tu_ia_y_base_de_datos: money(10200),
  gb_adicional: money(4300),
  recargas: [money(21000), money(94000), money(235000), money(470000)],
  anual: { paga_meses: 10, cubre_meses: 12 },
};

/** The same route before the first month: today's fixed list, no month, no rate. */
export const FIXED_LIST: MonthPrices = { ...MONTH_PRICES, mes: null, vigente_hasta: null, tasa_comercial: null, nota: null };
