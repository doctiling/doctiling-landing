import { describe, it, expect, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithHost } from '../helpers/host';
import userEvent from '@testing-library/user-event';
import { USE_CASE_SLUGS } from '../../src/use-cases';
import { COMPARE_SLUGS } from '../../src/compare';
import { GUIDE_SLUGS } from '../../src/guides';

class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}
vi.stubGlobal('ResizeObserver', ResizeObserverMock);

class IntersectionObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}
vi.stubGlobal('IntersectionObserver', IntersectionObserverMock);

vi.mock('../../src/components/DemoRequestForm', () => ({
  DemoRequestForm: () => <div data-testid="demo-form" />,
}));
vi.mock('@doctiling/ui/molecules/dropdown-menu', () => ({
  DropdownMenu: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  DropdownMenuTrigger: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  DropdownMenuContent: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  DropdownMenuItem: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));


import FaqPage from '../../src/components/FaqPageClient';
import EnterprisePage from '../../src/components/EnterprisePageClient';
import ProductPage from '../../src/components/ProductPageClient';

// Sections that lived on the long home and now have their own page (doctiling-landing#43).
describe('/faq', () => {
  it('answers the pricing FAQ with the AI balance, not a price per query', async () => {
    const user = userEvent.setup();
    renderWithHost(<FaqPage />, { locale: 'es', t: undefined });
    await user.click(screen.getByRole('button', { name: /cuánto cuesta|precio/i }));
    const answer = screen.getByText(/Depende de si eres una persona o una empresa/);
    expect(answer).toHaveTextContent('$68.100');
    expect(answer).toHaveTextContent('$20.000');
    expect(answer).not.toHaveTextContent('por consulta');
  });

  it('reveals an FAQ answer when its question is clicked', async () => {
    const user = userEvent.setup();
    renderWithHost(<FaqPage />);
    expect(screen.queryByText('landing.faq.items.grounded.a')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /landing\.faq\.items\.grounded\.q/ }));
    expect(screen.getByText('landing.faq.items.grounded.a')).toBeInTheDocument();
  });

  it('opens the FAQ with the number-one objection: how it differs from a general AI chat', () => {
    renderWithHost(<FaqPage />);
    const questions = screen.getAllByRole('button', { name: /landing\.faq\.items\..*\.q/ });
    expect(questions[0]).toHaveTextContent('landing.faq.items.grounded.q');
  });
});

describe('/enterprise', () => {
  it('keeps sectors to one line of chips: each to its use case, and the way to /verticals', () => {
    const { container } = renderWithHost(<EnterprisePage />);
    const chips = Array.from(container.querySelectorAll('section#verticals li a')).map((l) => l.getAttribute('href'));
    expect(chips).toEqual([
      '/es/use-cases/legal',
      '/es/use-cases/healthcare',
      '/es/use-cases/finance',
      '/es/verticals#accounting',
      '/es/use-cases/research',
      '/es/use-cases/consulting',
    ]);
    expect(screen.getByRole('link', { name: /landing\.verticals\.stripMore/ })).toHaveAttribute('href', '/es/verticals');
    expect(screen.queryByText('landing.verticals.edgeLabel')).not.toBeInTheDocument();
  });

  it('opens the contact section on the company quote when the host takes quotes', () => {
    renderWithHost(<EnterprisePage />, { submitQuoteRequest: async () => ({ ok: true }) });
    expect(screen.getByRole('tab', { name: 'landing.contact.tabs.quote' })).toHaveAttribute('aria-selected', 'true');
  });
});

describe('/product', () => {
  it('proves with three measured claims that link to the method, and no strip of numbers under the hero', () => {
    renderWithHost(<ProductPage />);
    expect(screen.queryByText('landing.proof.label')).not.toBeInTheDocument();
    for (const key of ['cites', 'small', 'edit']) {
      expect(screen.getByText(`landing.proof.items.${key}.text`)).toBeInTheDocument();
    }
    const method = screen.getAllByRole('link', { name: /landing\.proof\.link/ });
    expect(method).toHaveLength(3);
    for (const link of method) expect(link).toHaveAttribute('href', '/es/documents#benchmarks');
  });

  it('tells the story the home used to: differentiator, then proof', () => {
    const { container } = renderWithHost(<ProductPage />);
    const ids = Array.from(container.querySelectorAll('section[id]')).map((s) => s.id);
    expect(ids.indexOf('differentiator')).toBeGreaterThanOrEqual(0);
    expect(ids.indexOf('differentiator')).toBeLessThan(ids.indexOf('benchmarks'));
  });
});
