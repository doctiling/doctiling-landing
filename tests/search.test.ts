import { describe, expect, it } from 'vitest';
import { buildSearchIndex, highlight, normalize, searchEntries, snippet, type SearchEntry } from '../src/search';
import { SEARCH_KEYWORDS } from '../src/search-keywords';

// doctiling-landing#43: the home search runs on the landing's own copy, in the browser.
describe('landing search', () => {
  it('indexes every page, guide, use case, comparison and FAQ answer in both locales', () => {
    for (const locale of ['es', 'en'] as const) {
      const index = buildSearchIndex(locale);
      const kinds = new Set(index.map((e) => e.kind));
      expect([...kinds].sort()).toEqual(['app', 'compare', 'faq', 'guide', 'page', 'useCase']);
      // Every entry has real copy, never a missing key echoed back.
      for (const e of index) {
        expect(e.title).not.toMatch(/^[a-zA-Z]+Page\.|^landing\./);
        expect(e.body.length).toBeGreaterThan(10);
      }
    }
  });

  it('ignores case and accents', () => {
    expect(normalize('Búsqueda RÁPIDA')).toBe('busqueda rapida');
    const hits = searchEntries(buildSearchIndex('es'), 'seguridad')
      .concat(searchEntries(buildSearchIndex('es'), 'SEGURIDÁD'));
    expect(hits.length).toBeGreaterThan(0);
  });

  it('ranks a title match above a body match and a whole word above a prefix', () => {
    const entries: SearchEntry[] = [
      { kind: 'page', title: 'Otra cosa', body: 'habla de contratos', path: 'a' },
      { kind: 'page', title: 'Contratos', body: 'nada', path: 'b' },
      { kind: 'page', title: 'Contratistas', body: 'nada', path: 'c' },
    ];
    expect(searchEntries(entries, 'contratos').map((h) => h.path)).toEqual(['b', 'a']);
    expect(searchEntries(entries, 'contrat').map((h) => h.path)).toEqual(['b', 'c', 'a']);
  });

  it('finds the MCP guide and nothing for noise or an empty query', () => {
    const index = buildSearchIndex('es');
    expect(searchEntries(index, 'mcp').map((h) => h.path)).toContain('guides/what-is-mcp');
    expect(searchEntries(index, 'zzqxw')).toEqual([]);
    expect(searchEntries(index, '  ')).toEqual([]);
  });

  it('links an FAQ answer to its anchor on /faq', () => {
    const hit = searchEntries(buildSearchIndex('es'), 'cuánto cuesta')[0];
    expect(hit.path).toBe('faq#pricing');
  });
});

import { applyEvent } from '../src/components/use-support-chat';

describe('support chat stream (doctiling-web#544)', () => {
  it('appends streamed text, takes back a rewind and ignores the rest', () => {
    let text = '';
    text = applyEvent(text, { status: 'Streaming', analysisChunk: 'Hola mundo' });
    text = applyEvent(text, { status: 'Rewind', rewindBy: 5 });
    text = applyEvent(text, { status: 'Thinking' });
    text = applyEvent(text, { status: 'Streaming', analysisChunk: 'equipo' });
    expect(text).toBe('Hola equipo');
  });
});

describe('stopwords (owner review 2026-12-03)', () => {
  it('"que precio" is about the price, not about "que"', () => {
    const top = searchEntries(buildSearchIndex('es'), 'que precio')[0];
    expect(top.path === 'pricing' || top.path === 'faq#pricing').toBe(true);
  });
});

describe('finding what people type, not what the copy says', () => {
  const top = (locale: 'es' | 'en', q: string, n = 3) => searchEntries(buildSearchIndex(locale), q, n).map((h) => h.path);

  it.each([
    ['es', 'android', 'landing#mobile-app'],
    ['es', 'celular', 'landing#mobile-app'],
    ['es', 'abogados', 'use-cases/legal'],
    ['es', 'sso', 'enterprise#security'],
    ['es', 'excel', 'documents'],
    ['es', 'contacto', 'pricing#demo'],
    ['es', 'iniciar sesion', 'signin'],
    ['es', 'instalar en mi servidor', 'pricing#self-host'],
    ['en', 'iphone', 'landing#mobile-app'],
    ['en', 'login', 'signin'],
    ['en', 'lawyers', 'use-cases/legal'],
  ] as const)('%s: "%s" finds %s', (locale, q, path) => {
    expect(top(locale, q)).toContain(path);
  });

  it('forgives one typo and the plural', () => {
    expect(top('es', 'presio')).toContain('pricing');
    expect(top('en', 'secuirty')).toContain('enterprise#security');
    expect(top('es', 'planes')).toContain('pricing');
  });

  it('does not take a short word for a typo of another', () => {
    const entries: SearchEntry[] = [{ kind: 'page', title: 'Casa', body: 'nada', path: 'a' }];
    expect(searchEntries(entries, 'cama')).toEqual([]);
  });

  it('only names the academy when the host does', () => {
    expect(buildSearchIndex('es').some((e) => e.kind === 'academy')).toBe(false);
    const hit = searchEntries(buildSearchIndex('es', null, { academyUrl: 'https://doctiling.academy' }), 'cursos')[0];
    expect(hit.url).toContain('utm_campaign=search');
  });

  it('keeps every path unique and every keyword list attached to a real entry', () => {
    const paths = buildSearchIndex('es', null, { academyUrl: 'https://doctiling.academy' }).map((e) => e.path);
    expect(new Set(paths).size).toBe(paths.length);
    for (const path of Object.keys(SEARCH_KEYWORDS)) expect(paths).toContain(path);
  });
});

describe('highlighting', () => {
  it('marks the matched words, accents and case aside, and loses no text', () => {
    const parts = highlight('Búsqueda y precios', 'busqueda precio');
    expect(parts.filter((p) => p.hit).map((p) => p.text)).toEqual(['Búsqueda', 'precios']);
    expect(parts.map((p) => p.text).join('')).toBe('Búsqueda y precios');
  });

  it('starts a long body shortly before its first match', () => {
    const body = `${'palabra '.repeat(30)}contrato final`;
    const text = snippet(body, 'contrato').map((p) => p.text).join('');
    expect(text.startsWith('…')).toBe(true);
    expect(text.endsWith('contrato final')).toBe(true);
    expect(text.length).toBeLessThan(70);
  });
});
