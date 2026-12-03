import { describe, expect, it } from 'vitest';
import { buildSearchIndex, normalize, searchEntries, type SearchEntry } from '../src/search';

// doctiling-landing#43: the home search runs on the landing's own copy, in the browser.
describe('landing search', () => {
  it('indexes every page, guide, use case, comparison and FAQ answer in both locales', () => {
    for (const locale of ['es', 'en'] as const) {
      const index = buildSearchIndex(locale);
      const kinds = new Set(index.map((e) => e.kind));
      expect([...kinds].sort()).toEqual(['compare', 'faq', 'guide', 'page', 'useCase']);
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
