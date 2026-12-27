import type { Metadata } from 'next';
import { FAQ_KEYS } from './components/faq-keys';
import { LANDING_MESSAGES, toLandingLocale, translate, type LandingLocale, type TranslateFn } from './i18n';
import { activeMonthPrices, withMonthPrices, type MonthPrices } from './month-prices';
import {
  LANDING_HOME_SLUG,
  comparePath,
  guidePath,
  useCasePath,
  type LandingPagePath,
  type LandingSlug,
} from './routes';
import { COMPARE_FAQ_KEYS, COMPARE_SLUGS, type CompareSlug } from './compare';
import { USE_CASE_FAQ_KEYS, USE_CASE_SLUGS, type UseCaseSlug } from './use-cases';
import { GUIDES, GUIDE_FAQ_KEYS, GUIDE_SLUGS, type GuideSlug } from './guides';
import { SOCIAL_PROFILES } from './social';
import { ACADEMY_URL } from './academy';
import { STORE_APPS } from './apps';

// Search-engine surface of every landing page: metadata (title, description,
// canonical + hreflang, Open Graph, Twitter) and the JSON-LD graphs. Server
// side by design — the host's page files call these and render the result, so
// crawlers see it in the initial HTML.

interface PageCopy {
  title: string;
  description: string;
  ogAlt: string;
  keywords: readonly string[];
}

type LocalizedCopy = Record<LandingLocale, PageCopy>;

const STATIC_SEO_COPY: Record<LandingSlug, LocalizedCopy> = {
  landing: {
    en: {
      title: 'AI knowledge base for teams | Doctiling',
      description:
        'AI knowledge base for teams, free to start with no credit card. Experts curate your sources; AI agents answer from them and cite every claim.',
      ogAlt: 'Doctiling — AI knowledge base for teams, curated by experts',
      keywords: [
        'knowledge base AI',
        'knowledge base management',
        'knowledge management',
        'knowledge curation',
        'RAG as a product',
        'shared knowledge base',
        'MCP knowledge base',
        'enterprise AI knowledge',
        'AI workspace',
        'document AI',
        'AI with citations',
        'retrieval augmented generation',
        'NotebookLM alternative',
        'AI agent',
        'consultant knowledge base',
        'second brain',
      ],
    },
    es: {
      title: 'Base de conocimiento con IA para equipos | Doctiling',
      description:
        'Base de conocimiento con IA para equipos, gratis para empezar y sin tarjeta. Expertos curan tus fuentes; agentes de IA responden desde ellas y citan todo.',
      ogAlt: 'Doctiling — base de conocimiento con IA para equipos, curada por expertos',
      keywords: [
        'base de conocimiento IA',
        'gestión de bases de conocimiento',
        'gestión del conocimiento',
        'curación de conocimiento',
        'RAG como producto',
        'base de conocimiento compartida',
        'MCP base de conocimiento',
        'IA empresarial conocimiento',
        'IA documentos',
        'IA con citas',
        'recuperación aumentada por generación',
        'alternativa a NotebookLM',
        'agente IA',
        'base de conocimiento consultor',
        'AI workspace',
        'segundo cerebro',
      ],
    },
  },
  documents: {
    en: {
      title: 'Document types in Doctiling — text, tables and graphs',
      description:
        'Text, table and graph documents in one knowledge base: blocks cut at headings, PDF tables rebuilt by geometry, graphs queried by neighbourhood — and charts, diagrams and mind maps the agent draws from them.',
      ogAlt: 'Doctiling document types — text, tables and graphs',
      keywords: [
        'document types AI',
        'graph document',
        'table document AI',
        'knowledge management',
        'PDF table extraction',
        'block level citations',
        'AI generated diagrams',
        'mind map AI',
      ],
    },
    es: {
      title: 'Tipos de documento en Doctiling — texto, tablas y grafos',
      description:
        'Documentos de texto, tabla y grafo en una sola base de conocimiento: bloques por encabezado, tablas de PDF reconstruidas por geometría, grafos consultados por vecindad — y los gráficos, diagramas y mapas mentales que el agente dibuja con ellos.',
      ogAlt: 'Tipos de documento de Doctiling — texto, tablas y grafos',
      keywords: [
        'tipos de documento IA',
        'documento de grafo',
        'documento de tabla IA',
        'gestión del conocimiento',
        'extracción de tablas PDF',
        'citas a nivel de bloque',
        'diagramas generados por IA',
        'mapa mental IA',
      ],
    },
  },
  connect: {
    en: {
      title: 'Connect Doctiling over MCP — apps, chats and coding agents',
      description:
        'Expose a knowledge base as an MCP endpoint with a scoped, revocable token: the mobile app, a team chat, a terminal agent or an internal system query it and get cited answers. Roles, security and self-hosting included.',
      ogAlt: 'Doctiling MCP connections — apps, chats and agents querying a knowledge base',
      keywords: [
        'MCP endpoint',
        'Model Context Protocol',
        'knowledge base API',
        'AI integrations',
        'shared knowledge base',
        'self-hosted AI knowledge base',
        'cited answers',
      ],
    },
    es: {
      title: 'Conecta Doctiling por MCP — apps, chats y agentes de código',
      description:
        'Expón una base de conocimiento como endpoint MCP con token acotado y revocable: la app móvil, un chat de equipo, un agente de terminal o un sistema interno la consultan y reciben respuestas citadas. Roles, seguridad y self-hosting incluidos.',
      ogAlt: 'Conexiones MCP de Doctiling — apps, chats y agentes consultando una base de conocimiento',
      keywords: [
        'endpoint MCP',
        'Model Context Protocol',
        'API base de conocimiento',
        'integraciones IA',
        'base de conocimiento compartida',
        'IA self-hosted',
        'respuestas citadas',
      ],
    },
  },
  verticals: {
    en: {
      title: 'Doctiling for your field — solutions by sector with cited answers',
      description:
        'How Doctiling grounds AI in your own documents for legal, healthcare, finance, accounting, research and consulting teams. Every answer cites the source — never guesses.',
      ogAlt: 'Doctiling solutions by field — cited answers grounded in your documents',
      keywords: [
        'AI for lawyers',
        'AI for healthcare',
        'AI for finance',
        'AI for accounting',
        'AI for research',
        'AI for consulting',
        'document AI by industry',
        'cited AI answers',
        'RAG by vertical',
        'contract review AI',
        'literature review AI',
        'data room AI',
      ],
    },
    es: {
      title: 'Doctiling para tu sector — soluciones con respuestas citadas',
      description:
        'Cómo Doctiling fundamenta la IA en tus propios documentos para equipos legales, de salud, finanzas, contabilidad, investigación y consultoría. Cada respuesta cita la fuente — nunca conjetura.',
      ogAlt: 'Soluciones de Doctiling por sector — respuestas citadas en tus documentos',
      keywords: [
        'IA para abogados',
        'IA para salud',
        'IA para finanzas',
        'IA para contabilidad',
        'IA para investigación',
        'IA para consultoría',
        'IA documental por industria',
        'respuestas IA con citas',
        'RAG por vertical',
        'revisión de contratos IA',
        'revisión de literatura IA',
        'data room IA',
      ],
    },
  },
  product: {
    en: {
      title: 'How Doctiling works — expert-curated knowledge worked by AI agents',
      description:
        'A process lives in a knowledge base, not in a new system: documents, tables and graphs the agent reads, analyses and writes, always citing the source. How it works and the proof from real teams.',
      ogAlt: 'How Doctiling works — expert-curated knowledge worked by AI agents',
      keywords: ['AI knowledge base', 'AI agent with citations', 'knowledge management', 'RAG as a product', 'AI workspace'],
    },
    es: {
      title: 'Cómo funciona Doctiling — conocimiento curado trabajado por agentes',
      description:
        'Un proceso vive en una base de conocimiento, no en un sistema nuevo: documentos, tablas y grafos que el agente lee, analiza y escribe, siempre con la cita a la fuente. Cómo funciona y la prueba con equipos reales.',
      ogAlt: 'Cómo funciona Doctiling — conocimiento curado trabajado por agentes de IA',
      keywords: ['base de conocimiento IA', 'agente IA con citas', 'gestión del conocimiento', 'RAG como producto', 'AI workspace'],
    },
  },
  enterprise: {
    en: {
      title: 'Doctiling for companies — governed AI knowledge base',
      description:
        'Your directory, roles, SSO, audit trail and a root who governs security: AI your security team can approve. Fields we serve and a quote for a space of your own.',
      ogAlt: 'Doctiling for companies — governed AI knowledge base',
      keywords: ['enterprise AI knowledge base', 'AI governance', 'SSO knowledge base', 'ISO 27001 AI', 'audit trail AI'],
    },
    es: {
      title: 'Doctiling para empresas — base de conocimiento con IA gobernada',
      description:
        'Tu directorio, roles, SSO, trazabilidad y un root que gobierna la seguridad: IA que tu equipo de seguridad puede aprobar. Los sectores que atendemos y una cotización para tu propio espacio.',
      ogAlt: 'Doctiling para empresas — base de conocimiento con IA gobernada',
      keywords: ['base de conocimiento IA empresarial', 'gobierno de IA', 'SSO base de conocimiento', 'ISO 27001 IA', 'trazabilidad IA'],
    },
  },
  faq: {
    en: {
      title: 'Doctiling FAQ — what it is, privacy, pricing and free access',
      description:
        'What Doctiling is, how it differs from an AI chat, who sees your documents, what it costs and how to start free with AI credit.',
      ogAlt: 'Doctiling frequently asked questions',
      keywords: ['Doctiling FAQ', 'AI knowledge base questions', 'free AI knowledge base', 'Doctiling pricing'],
    },
    es: {
      title: 'Preguntas frecuentes de Doctiling — qué es, privacidad, precios y acceso gratis',
      description:
        'Qué es Doctiling, en qué se diferencia de un chat de IA, quién ve tus documentos, cuánto cuesta y cómo empezar gratis con crédito de IA.',
      ogAlt: 'Preguntas frecuentes de Doctiling',
      keywords: ['preguntas frecuentes Doctiling', 'qué es Doctiling', 'base de conocimiento IA gratis', 'precios Doctiling'],
    },
  },
  'mobile-app': {
    en: {
      title: 'Doctiling app for iPhone and Android — ask your documents',
      description:
        'The Doctiling app, free on the App Store and Google Play: ask your knowledge bases, open the source of every answer, record notes and upload documents from your phone.',
      ogAlt: 'Doctiling app for iPhone and Android',
      keywords: ['Doctiling app', 'AI knowledge base app', 'chat with documents app', 'document AI iPhone', 'document AI Android'],
    },
    es: {
      title: 'App de Doctiling para iPhone y Android — pregunta a tus documentos',
      description:
        'La app de Doctiling, gratis en App Store y Google Play: pregunta a tus bases de conocimiento, abre la fuente de cada respuesta, graba notas y sube documentos desde el teléfono.',
      ogAlt: 'App de Doctiling para iPhone y Android',
      keywords: ['app Doctiling', 'app base de conocimiento IA', 'app para chatear con documentos', 'IA documentos iPhone', 'IA documentos Android'],
    },
  },
  pricing: {
    en: {
      title: 'Doctiling pricing — AI balance and top-ups',
      description:
        'Every Doctiling plan comes with a monthly AI balance in pesos. How it is spent, what happens when it runs out (AI pauses, everything else keeps working) and how far each top-up goes — never a charge you did not decide.',
      ogAlt: 'Doctiling pricing — monthly AI balance and top-ups',
      keywords: [
        'Doctiling pricing',
        'AI knowledge base pricing',
        'AI credits top-up',
        'AI usage balance',
        'pay as you go AI',
        'knowledge base plans',
      ],
    },
    es: {
      title: 'Precios de Doctiling — saldo de IA y recargas',
      description:
        'Cada plan de Doctiling trae un saldo de IA mensual en pesos. Cómo se gasta, qué pasa si se acaba (la IA se pausa y todo lo demás sigue) y cuánto rinde cada recarga — nunca un cobro que no hayas decidido.',
      ogAlt: 'Precios de Doctiling — saldo de IA mensual y recargas',
      keywords: [
        'precios Doctiling',
        'precio base de conocimiento IA',
        'recargas de IA',
        'saldo de IA',
        'IA por consumo',
        'planes base de conocimiento',
      ],
    },
  },
};

export const VERTICAL_KEYS = ['legal', 'health', 'finance', 'accounting', 'research', 'consulting'] as const;

/** Copy every catalogue page (use case, comparison) exposes to search: H1, FAQ and the seo block. */
interface CatalogueCopy {
  h1: string;
  seo: { title: string; description: string; ogAlt: string; keywords: string };
  faq: Record<string, { q: string; a: string }>;
}

type CatalogueNamespace = 'useCasesPage' | 'comparePage' | 'guidesPage';

function catalogueCopy(namespace: CatalogueNamespace, slug: string, locale: LandingLocale): CatalogueCopy {
  const page = (LANDING_MESSAGES[locale] as unknown as Record<CatalogueNamespace, { items: Record<string, CatalogueCopy> }>)[
    namespace
  ];
  return page.items[slug];
}

/** The `useCasesPage.items.{slug}` block of a dictionary — the copy the page renders. */
export const useCaseCopy = (slug: UseCaseSlug, locale: LandingLocale) => catalogueCopy('useCasesPage', slug, locale);
/** The `comparePage.items.{slug}` block of a dictionary — the copy the page renders. */
export const compareCopy = (slug: CompareSlug, locale: LandingLocale) => catalogueCopy('comparePage', slug, locale);
/** The `guidesPage.items.{slug}` block of a dictionary — the copy the page renders. */
export const guideCopy = (slug: GuideSlug, locale: LandingLocale) => catalogueCopy('guidesPage', slug, locale);

function catalogueSeoCopy(namespace: CatalogueNamespace, slug: string): LocalizedCopy {
  const of = (locale: LandingLocale): PageCopy => {
    const { seo } = catalogueCopy(namespace, slug, locale);
    return {
      title: seo.title,
      description: seo.description,
      ogAlt: seo.ogAlt,
      keywords: seo.keywords.split(',').map((k) => k.trim()).filter(Boolean),
    };
  };
  return { en: of('en'), es: of('es') };
}

/**
 * Search copy of every page. Static pages keep theirs here; catalogue pages
 * read it from the dictionaries (`{useCasesPage,comparePage,guidesPage}.items.{slug}.seo`),
 * so the page and its metadata can never disagree.
 */
export const LANDING_SEO_COPY = {
  ...STATIC_SEO_COPY,
  ...Object.fromEntries(USE_CASE_SLUGS.map((slug) => [useCasePath(slug), catalogueSeoCopy('useCasesPage', slug)])),
  ...Object.fromEntries(COMPARE_SLUGS.map((slug) => [comparePath(slug), catalogueSeoCopy('comparePage', slug)])),
  ...Object.fromEntries(GUIDE_SLUGS.map((slug) => [guidePath(slug), catalogueSeoCopy('guidesPage', slug)])),
} as Record<LandingPagePath, LocalizedCopy>;

export interface LandingSeoContext {
  /** Canonical origin, no trailing slash (`https://www.doctiling.app`). */
  siteUrl: string;
  locale: string;
  /**
   * Optional (doctiling-landing#61): the month's prices the host also hands the page (`LandingHost.monthPrices`),
   * so the structured FAQ quotes what a visitor reads. Without them the output is the hand-written one.
   */
  monthPrices?: MonthPrices | null;
}

/** Open Graph locales per page language: the first is `og:locale`, the rest `og:locale:alternate`. */
export const OG_LOCALES: Record<LandingLocale, readonly string[]> = {
  es: ['es_419', 'es_ES', 'en_US'],
  en: ['en_US', 'es_419'],
};

/**
 * The organization's profiles on other sites (schema.org `sameAs`). Only real,
 * public profiles go here — each one tells search engines the brand exists off
 * its own domain. Brand social channels live in ./social (also shown in the
 * footer); add LinkedIn, Product Hunt, G2… as they are created.
 */
export const ORG_PROFILES: readonly string[] = [
  'https://github.com/doctiling',
  ACADEMY_URL,
  ...SOCIAL_PROFILES.map((p) => p.url),
];

const ogImage = (siteUrl: string, locale: LandingLocale) => `${siteUrl}/og/og-${locale}.png`;
const pageUrl = (siteUrl: string, locale: string, path: LandingPagePath) => `${siteUrl}/${locale}/${path}`;

export function landingMetadata(slug: LandingPagePath, { siteUrl, locale }: LandingSeoContext): Metadata {
  const lang = toLandingLocale(locale);
  const copy = LANDING_SEO_COPY[slug][lang];
  const canonical = pageUrl(siteUrl, lang, slug);
  const image = ogImage(siteUrl, lang);
  return {
    metadataBase: new URL(siteUrl),
    // absolute: a host title template would append the brand and duplicate it
    title: { absolute: copy.title },
    description: copy.description,
    keywords: [...copy.keywords],
    alternates: {
      canonical,
      languages: {
        en: pageUrl(siteUrl, 'en', slug),
        es: pageUrl(siteUrl, 'es', slug),
        'x-default': pageUrl(siteUrl, 'es', slug),
      },
    },
    openGraph: {
      type: slug.startsWith('guides/') ? 'article' : 'website',
      title: copy.title,
      description: copy.description,
      url: canonical,
      siteName: 'Doctiling',
      // Spanish targets Latin America first (es_419), Spain stays an alternate.
      locale: OG_LOCALES[lang][0],
      alternateLocale: [...OG_LOCALES[lang].slice(1)],
      images: [{ url: image, width: 1200, height: 630, alt: copy.ogAlt }],
    },
    twitter: {
      card: 'summary_large_image',
      title: copy.title,
      description: copy.description,
      images: [image],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, 'max-image-preview': 'large' },
    },
  };
}

/** Organization + WebSite + SoftwareApplication + MobileApplication per store + FAQPage, from the same copy the page renders. */
export function landingHomeJsonLd({ siteUrl, locale, monthPrices }: LandingSeoContext): Record<string, unknown> {
  const lang = toLandingLocale(locale);
  const copy = LANDING_SEO_COPY.landing[lang];
  const url = pageUrl(siteUrl, lang, LANDING_HOME_SLUG);
  const month = activeMonthPrices(monthPrices);
  const lookup: TranslateFn = (key, values) => translate(LANDING_MESSAGES[lang], key, values);
  const t = month ? withMonthPrices(lookup, month, lang) : lookup;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${siteUrl}#org`,
        name: 'Doctiling',
        url: siteUrl,
        logo: `${siteUrl}/icon.svg`,
        sameAs: [...ORG_PROFILES],
        contactPoint: [
          {
            '@type': 'ContactPoint',
            email: 'support@doctiling.app',
            contactType: 'customer support',
            availableLanguage: ['en', 'es'],
          },
        ],
      },
      {
        '@type': 'WebSite',
        '@id': `${siteUrl}#site`,
        url: siteUrl,
        name: 'Doctiling',
        inLanguage: lang,
        publisher: { '@id': `${siteUrl}#org` },
      },
      {
        '@type': 'SoftwareApplication',
        '@id': `${siteUrl}#app`,
        name: 'Doctiling',
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web, iOS, macOS, Windows, Android',
        description: copy.description,
        url,
        image: ogImage(siteUrl, lang),
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      },
      // The published mobile app, one node per store.
      ...STORE_APPS.map((app) => ({
        '@type': 'MobileApplication',
        '@id': `${siteUrl}#app-${app.os.toLowerCase()}`,
        name: 'Doctiling',
        applicationCategory: 'BusinessApplication',
        operatingSystem: app.os,
        description: t('landing.apps.lede'),
        url: app.url,
        installUrl: app.url,
        publisher: { '@id': `${siteUrl}#org` },
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      })),
      {
        '@type': 'FAQPage',
        '@id': `${url}#faq`,
        inLanguage: lang,
        mainEntity: FAQ_KEYS.map((key) => ({
          '@type': 'Question',
          name: t(`landing.faq.items.${key}.q`),
          acceptedAnswer: { '@type': 'Answer', text: t(`landing.faq.items.${key}.a`) },
        })),
      },
    ],
  };
}

/** BreadcrumbList + ItemList of the sectors, from the rendered copy. */
export function verticalsJsonLd({ siteUrl, locale }: LandingSeoContext): Record<string, unknown> {
  const lang = toLandingLocale(locale);
  const url = pageUrl(siteUrl, lang, 'verticals');
  const items = (LANDING_MESSAGES[lang] as { verticalsPage: { items: Record<string, { title: string; solution: string }> } })
    .verticalsPage.items;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Doctiling', item: pageUrl(siteUrl, lang, LANDING_HOME_SLUG) },
          { '@type': 'ListItem', position: 2, name: LANDING_SEO_COPY.verticals[lang].title, item: url },
        ],
      },
      {
        '@type': 'ItemList',
        '@id': `${url}#verticals`,
        name: LANDING_SEO_COPY.verticals[lang].title,
        itemListElement: VERTICAL_KEYS.map((key, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: items[key].title,
          description: items[key].solution,
        })),
      },
    ],
  };
}

interface Crumb {
  name: string;
  path: LandingPagePath;
}

/** BreadcrumbList + FAQPage + SoftwareApplication of a catalogue page, from the copy it renders. */
function catalogueJsonLd(
  path: LandingPagePath,
  copy: CatalogueCopy,
  faqKeys: readonly string[],
  parents: Crumb[],
  { siteUrl, locale }: LandingSeoContext,
): Record<string, unknown> {
  const lang = toLandingLocale(locale);
  const url = pageUrl(siteUrl, lang, path);
  const crumbs: Crumb[] = [{ name: 'Doctiling', path: LANDING_HOME_SLUG }, ...parents, { name: copy.h1, path }];
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: crumbs.map((c, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: c.name,
          item: pageUrl(siteUrl, lang, c.path),
        })),
      },
      {
        '@type': 'FAQPage',
        '@id': `${url}#faq`,
        inLanguage: lang,
        mainEntity: faqKeys.map((key) => ({
          '@type': 'Question',
          name: copy.faq[key].q,
          acceptedAnswer: { '@type': 'Answer', text: copy.faq[key].a },
        })),
      },
      {
        '@type': 'SoftwareApplication',
        '@id': `${siteUrl}#app`,
        name: 'Doctiling',
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web, iOS, macOS, Windows, Android',
        description: LANDING_SEO_COPY[path][lang].description,
        url,
        image: ogImage(siteUrl, lang),
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      },
    ],
  };
}

/** Use-case page: Doctiling › Solutions by sector › the case. */
export function useCaseJsonLd(slug: UseCaseSlug, ctx: LandingSeoContext): Record<string, unknown> {
  const lang = toLandingLocale(ctx.locale);
  const breadcrumb = (LANDING_MESSAGES[lang] as unknown as { useCasesPage: { labels: { breadcrumb: string } } })
    .useCasesPage.labels.breadcrumb;
  return catalogueJsonLd(
    useCasePath(slug),
    useCaseCopy(slug, lang),
    USE_CASE_FAQ_KEYS,
    [{ name: breadcrumb, path: 'verticals' }],
    ctx,
  );
}

/** Comparison page: Doctiling › Doctiling vs X. */
export function compareJsonLd(slug: CompareSlug, ctx: LandingSeoContext): Record<string, unknown> {
  const lang = toLandingLocale(ctx.locale);
  return catalogueJsonLd(comparePath(slug), compareCopy(slug, lang), COMPARE_FAQ_KEYS, [], ctx);
}

/** Guide page: Doctiling › Guides › the guide, as an Article with its FAQ. */
export function guideJsonLd(slug: GuideSlug, { siteUrl, locale }: LandingSeoContext): Record<string, unknown> {
  const lang = toLandingLocale(locale);
  const path = guidePath(slug);
  const url = pageUrl(siteUrl, lang, path);
  const copy = guideCopy(slug, lang);
  const entry = GUIDES[slug];
  const breadcrumb = (LANDING_MESSAGES[lang] as unknown as { guidesPage: { labels: { breadcrumb: string } } }).guidesPage
    .labels.breadcrumb;
  const org = { '@type': 'Organization', '@id': `${siteUrl}#org`, name: 'Doctiling', url: siteUrl };
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Doctiling', item: pageUrl(siteUrl, lang, LANDING_HOME_SLUG) },
          { '@type': 'ListItem', position: 2, name: breadcrumb },
          { '@type': 'ListItem', position: 3, name: copy.h1, item: url },
        ],
      },
      {
        '@type': 'Article',
        '@id': `${url}#article`,
        headline: copy.h1,
        description: LANDING_SEO_COPY[path][lang].description,
        inLanguage: lang,
        datePublished: entry.published,
        dateModified: entry.updated,
        author: org,
        publisher: { ...org, logo: { '@type': 'ImageObject', url: `${siteUrl}/icon.svg` } },
        image: ogImage(siteUrl, lang),
        mainEntityOfPage: url,
      },
      {
        '@type': 'FAQPage',
        '@id': `${url}#faq`,
        inLanguage: lang,
        mainEntity: GUIDE_FAQ_KEYS.map((key) => ({
          '@type': 'Question',
          name: copy.faq[key].q,
          acceptedAnswer: { '@type': 'Answer', text: copy.faq[key].a },
        })),
      },
    ],
  };
}
