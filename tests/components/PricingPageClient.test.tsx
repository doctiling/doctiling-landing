import { describe, it, expect, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithHost } from '../helpers/host';

class IntersectionObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}
vi.stubGlobal('IntersectionObserver', IntersectionObserverMock);

import PricingPage from '../../src/components/PricingPageClient';

describe('PricingPage', () => {
  it('explains top-ups in four steps and lists the four amounts, the minimum first', () => {
    const { container } = renderWithHost(<PricingPage />);
    expect(container.querySelector('section#top-ups')).not.toBeNull();
    expect(screen.getByRole('heading', { level: 2, name: 'landing.tiers.topups.title' })).toBeInTheDocument();
    for (const step of ['s1', 's2', 's3', 's4']) {
      expect(screen.getByText(`landing.tiers.topups.steps.${step}.title`)).toBeInTheDocument();
    }
    for (const col of ['pack', 'price', 'each']) {
      expect(screen.getByRole('columnheader', { name: `landing.tiers.topups.cols.${col}` })).toBeInTheDocument();
    }
    expect(Array.from(container.querySelectorAll('[data-pack]')).map((r) => r.getAttribute('data-pack'))).toEqual([
      'p50',
      'p200',
      'p500',
      'p1000',
    ]);
    for (const pack of ['p50', 'p200', 'p500', 'p1000']) {
      const row = container.querySelector(`[data-pack="${pack}"]`);
      for (const cell of ['name', 'price', 'each']) {
        expect(row).toHaveTextContent(`landing.tiers.topups.packs.${pack}.${cell}`);
      }
    }
    expect(screen.getByText('landing.tiers.topups.note')).toBeInTheDocument();
  });

  it('reads top-ups in dollars in English, with the peso charge in the note', () => {
    const { container } = renderWithHost(<PricingPage />, { locale: 'en', t: undefined });
    for (const pack of ['p50', 'p200', 'p500', 'p1000']) {
      expect(container.querySelector(`[data-pack="${pack}"]`)).toHaveTextContent(/≈ USD \d+.*[\d,]+ queries/);
    }
    expect(container.querySelector('section#top-ups table + p')).toHaveTextContent(
      /COP 20,000, COP 90,000, COP 225,000 or COP 450,000/,
    );
  });

  it('keeps top-ups in pesos alone in Spanish', () => {
    const { container } = renderWithHost(<PricingPage />, { locale: 'es', t: undefined });
    const section = container.querySelector('section#top-ups');
    expect(section).not.toHaveTextContent('USD');
    expect(section!.querySelector('[data-pack="p50"]')).toHaveTextContent('$20.000');
  });

  it('states its own promise, one h1, and carries the plans and the contact form (doctiling-landing#43)', () => {
    const { container } = renderWithHost(<PricingPage />);
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByText('pricingPage.hero.title')).toBeInTheDocument();
    expect(container.querySelector('section#stack')).not.toBeNull();
    expect(container.querySelector('section#demo')).not.toBeNull();
  });

  it('carries the fine print moved off the home page: parts, billing facts and every notice', () => {
    const { container } = renderWithHost(<PricingPage />);
    expect(container.querySelector('section#fine-print')).not.toBeNull();
    for (const part of ['compute', 'studio', 'info', 'ai']) {
      expect(screen.getByText(`landing.tiers.parts.items.${part}.title`)).toBeInTheDocument();
    }
    expect(Array.from(container.querySelectorAll('[data-billing]')).map((d) => d.getAttribute('data-billing'))).toEqual([
      'fixed',
      'monthly',
      'annual',
      'ownAi',
      'overdue',
      'cancel',
    ]);
    // The staged-rollout notice closes the list; the account base and the AI balance in pesos are here now.
    const order = Array.from(container.querySelectorAll('[data-disclaimer]')).map((li) => li.getAttribute('data-disclaimer'));
    expect(order).toEqual(['d1', 'd10', 'd11', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd9', 'd8']);
  });

  it('states the reference exchange rate once, in English', () => {
    const { container } = renderWithHost(<PricingPage />, { locale: 'en', t: undefined });
    expect(container.querySelector('[data-disclaimer="d1"]')).toHaveTextContent(/USD.*COP 3,270/);
  });
});
