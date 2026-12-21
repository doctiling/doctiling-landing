import { describe, it, expect, vi } from 'vitest';
import { fireEvent, screen, within } from '@testing-library/react';
import { renderWithHost } from './helpers/host';

class IntersectionObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}
vi.stubGlobal('IntersectionObserver', IntersectionObserverMock);

import {
  ACADEMY_LESSON_IDS,
  ACADEMY_PATHWAYS,
  GUIDE_ACADEMY,
  academyHref,
} from '../src/academy';
import { GUIDE_SLUGS } from '../src/guides';
import { LANDING_EVENTS } from '../src/analytics';
import { LandingFooter } from '../src/components/LandingFooter';
import GuidePageClient from '../src/components/GuidePageClient';
import { ORG_PROFILES } from '../src/seo';
import { llmsTxt } from '../src/llms';

const ACADEMY = 'https://doctiling.academy';
const footerProps = { locale: 'es', isAuthed: false, appHref: '/app', signinHref: '/signin' };

// Spec landing 010: the academy is visible wherever a visitor evaluating the product would look for it.
describe('academy links (spec landing 010)', () => {
  it('maps guides only to lessons and pathways the academy publishes', () => {
    for (const [slug, target] of Object.entries(GUIDE_ACADEMY)) {
      expect(GUIDE_SLUGS).toContain(slug);
      if (target.kind === 'lesson') expect(ACADEMY_LESSON_IDS).toContain(target.id);
      else expect(ACADEMY_PATHWAYS.map((p) => p.id)).toContain(target.id);
    }
    expect(Object.keys(GUIDE_ACADEMY).sort()).toEqual([...GUIDE_SLUGS].sort());
  });

  it('builds deep links with the placement as utm_campaign', () => {
    expect(academyHref(ACADEMY, '/lecciones/mcp', 'guide')).toBe(
      `${ACADEMY}/lecciones/mcp?utm_source=www&utm_medium=landing&utm_campaign=guide`,
    );
    expect(academyHref(`${ACADEMY}/`, '', 'nav')).toBe(`${ACADEMY}/?utm_source=www&utm_medium=landing&utm_campaign=nav`);
  });

  it('shows nothing about the academy when the host passes no academyUrl', () => {
    renderWithHost(<LandingFooter {...footerProps} />);
    expect(screen.queryByText('landing.footer.columns.learn')).toBeNull();
    renderWithHost(<GuidePageClient slug="what-is-mcp" />);
    expect(screen.queryByText('landing.academy.guide.title')).toBeNull();
  });

  it('adds a Learn column to the footer with the academy and its four pathways', () => {
    const track = vi.fn();
    renderWithHost(<LandingFooter {...footerProps} />, { academyUrl: ACADEMY, track });
    const column = screen.getByRole('navigation', { name: 'landing.footer.columns.learn' });
    const links = within(column).getAllByRole('link');
    expect(links).toHaveLength(1 + ACADEMY_PATHWAYS.length);
    for (const link of links) {
      expect(link.getAttribute('href')).toMatch(/^https:\/\/doctiling\.academy\//);
      expect(link).toHaveAttribute('target', '_blank');
      expect(link.getAttribute('rel')).toContain('noopener');
      expect(link.getAttribute('rel') ?? '').not.toContain('nofollow');
    }
    for (const p of ACADEMY_PATHWAYS) {
      expect(links.some((l) => l.getAttribute('href')?.includes(`/rutas/${p.id}?`))).toBe(true);
    }
    fireEvent.click(links[0]);
    expect(track).toHaveBeenCalledWith(LANDING_EVENTS.academyClick, { placement: 'footer' });
  });

  it('closes a guide with the lesson that goes deeper', () => {
    renderWithHost(<GuidePageClient slug="what-is-mcp" />, { academyUrl: ACADEMY });
    const block = screen.getByRole('region', { name: 'landing.academy.guide.title' });
    const link = within(block).getByRole('link');
    expect(link.getAttribute('href')).toContain('/lecciones/mcp?');
  });

  it('tells search engines and LLMs the academy exists', () => {
    expect(ORG_PROFILES).toContain(ACADEMY);
    expect(llmsTxt()).toContain(ACADEMY);
    for (const p of ACADEMY_PATHWAYS) expect(llmsTxt()).toContain(`${ACADEMY}/rutas/${p.id}`);
  });
});
