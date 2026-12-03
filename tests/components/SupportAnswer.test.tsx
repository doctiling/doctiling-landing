import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SupportAnswer, linkCitations } from '../../src/components/SupportAnswer';

const wiki = (id: string) => `https://studio.example/es/p/wiki?doc=${id}`;

// doctiling-web#544: a support answer reads as prose with links to the guides, never raw ids.
describe('SupportAnswer', () => {
  it('turns a citation into a link to the guide, without the footnote number or the id', () => {
    const out = linkCitations('…en vez de adivinar [1] doc:mwxt2ku5tsdl1b-mwxt8nxs9rj2s9 "1. Qué es Doctiling".', wiki, 'la guía');
    expect(out).toBe('…en vez de adivinar [1. Qué es Doctiling](https://studio.example/es/p/wiki?doc=mwxt2ku5tsdl1b-mwxt8nxs9rj2s9).');
  });

  it('keeps the bare title when there is no wiki, and a fallback when there is no title', () => {
    expect(linkCitations('ver doc:ab-12 "Guía"', () => null, 'la guía')).toBe('ver Guía');
    expect(linkCitations('ver [doc:ab-12]', () => null, 'la guía')).toBe('ver la guía');
  });

  it('renders paragraphs, lists, bold and the citation link', () => {
    render(
      <SupportAnswer
        text={'Para compartir:\n\n- Abre la **base**\n- Ve a Compartir doc:ab-12 "10. Compartir una base"\n\nListo.'}
        hrefFor={wiki}
        fallback="la guía"
      />,
    );
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByText('base').tagName).toBe('STRONG');
    expect(screen.getByRole('link', { name: '10. Compartir una base' })).toHaveAttribute('href', wiki('ab-12'));
    expect(screen.queryByText(/doc:/)).toBeNull();
  });
});

import { splitFollowups } from '../../src/components/SupportAnswer';

describe('splitFollowups (owner review 2026-12-03)', () => {
  it('takes the suggested questions out of the answer', () => {
    const out = splitFollowups('Respuesta.\n\n<followups> → ¿Qué incluye cada plan? → ¿Qué pasa si un pago falla? </followups>');
    expect(out).toEqual({ text: 'Respuesta.', followups: ['¿Qué incluye cada plan?', '¿Qué pasa si un pago falla?'] });
  });

  it('reads one per line too, and hides a block still streaming', () => {
    expect(splitFollowups('A\n<followups>\n- ¿Uno?\n- ¿Dos?\n</followups>').followups).toEqual(['¿Uno?', '¿Dos?']);
    expect(splitFollowups('A <followups> → ¿Me')).toEqual({ text: 'A', followups: [] });
    expect(splitFollowups('Sin sugerencias')).toEqual({ text: 'Sin sugerencias', followups: [] });
  });
});
