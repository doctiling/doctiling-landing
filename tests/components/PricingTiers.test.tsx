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


import PricingPage from '../../src/components/PricingPageClient';

// The plans moved from the home to /pricing (doctiling-landing#43): same contract, new page.
describe('plans on /pricing', () => {
  it('a company asks for a quote; a person buys a plan online in the shared studio', async () => {
    const user = userEvent.setup();
    const { container } = renderWithHost(<PricingPage />);
    // The company tab opens first; a person picks their own tab to see the buy buttons.
    await user.click(screen.getByRole('tab', { name: 'landing.tiers.tabs.personal' }));
    expect(screen.getByRole('link', { name: /landing\.tiers\.items\.personal\.cta/ })).toHaveAttribute(
      'href',
      'https://studio.doctiling.app/es/planes',
    );
    const buys = [...container.querySelectorAll('[data-audience="personal"] [data-buy]')].map((a) => [
      a.getAttribute('data-buy'),
      a.getAttribute('href'),
    ]);
    expect(buys).toEqual([
      ['basico', 'https://studio.doctiling.app/es/planes?plan=basico'],
      ['avanzado', 'https://studio.doctiling.app/es/planes?plan=avanzado'],
      ['maximo', 'https://studio.doctiling.app/es/planes?plan=maximo'],
    ]);
    expect(screen.getByRole('link', { name: 'landing.tiers.plans.choose: landing.tiers.plans.items.advanced.name' }))
      .toHaveAttribute('href', 'https://studio.doctiling.app/es/planes?plan=avanzado');
    // A company's CTA appears once its tab is picked; no buy button there: a company comes in through a quote.
    await user.click(screen.getByRole('tab', { name: 'landing.tiers.tabs.gold' }));
    // Free starts at the sign-in (open sign-up, doctiling-web#538); a company asks on this page.
    expect(screen.getByRole('link', { name: /landing\.tiers\.items\.free\.cta/ })).toHaveAttribute('href', '/es/signin');
    for (const tier of ['gold', 'platinum']) {
      expect(
        screen.getByRole('link', { name: new RegExp(`landing\\.tiers\\.items\\.${tier}\\.cta`) }),
      ).toHaveAttribute('href', '#demo');
    }
    expect(container.querySelector('[data-audience="gold"] [data-buy]')).toBeNull();
  });

  it('prices a person and a company apart, each panel with its own three plan prices', () => {
    const { container } = renderWithHost(<PricingPage />);
    for (const audience of ['personal', 'gold']) {
      const panel = container.querySelector(`[data-audience="${audience}"]`);
      expect(panel).not.toBeNull();
      for (const plan of ['basic', 'advanced', 'max']) {
        expect(panel!.querySelector(`[data-plan="${plan}"]`)).toHaveTextContent(
          `landing.tiers.plans.items.${plan}.queries`,
        );
        expect(panel!.querySelector(`[data-plan="${plan}"]`)).toHaveTextContent(
          `landing.tiers.items.${audience}.prices.${plan}`,
        );
      }
      for (const key of ['price', 'priceNote', 'priceLabel', 'note', 'benefitsTitle', 'useTitle']) {
        expect(panel).toHaveTextContent(`landing.tiers.items.${audience}.${key}`);
      }
      for (const b of ['b1', 'b2', 'b3', 'b4', 'b5']) {
        expect(panel).toHaveTextContent(`landing.tiers.items.${audience}.benefits.${b}`);
      }
      for (const s of ['s1', 's2', 's3']) {
        expect(panel).toHaveTextContent(`landing.tiers.items.${audience}.use.${s}.title`);
      }
    }
    // A company panel never carries a person's prices, nor the other way round.
    expect(container.querySelector('[data-audience="gold"]')).not.toHaveTextContent('landing.tiers.items.personal.prices');
    expect(container.querySelector('[data-audience="personal"]')).not.toHaveTextContent('landing.tiers.items.gold.prices');
  });

  it('reads in dollars in English, with the peso charge under each plan price', () => {
    const { container } = renderWithHost(<PricingPage />, { locale: 'en', t: undefined });
    for (const audience of ['personal', 'gold']) {
      for (const plan of ['basic', 'advanced', 'max']) {
        const card = container.querySelector(`[data-audience="${audience}"] [data-plan="${plan}"]`);
        expect(card!.querySelector('[data-price]')).toHaveTextContent(/^≈ USD \d+$/);
        expect(card!.querySelector('[data-billed]')).toHaveTextContent(/^billed as COP [\d,]+$/);
      }
    }
    // Plans speak in queries, not in the AI balance behind them (that lives in the fine print on /pricing).
    expect(container.querySelector('[data-audience="gold"] [data-plan="basic"]')).toHaveTextContent('About 150 queries a month');
    expect(container.querySelector('section#stack')).not.toHaveTextContent('68,100');
  });

  it('keeps Spanish in pesos alone: no dollar figure and no second price line', () => {
    const { container } = renderWithHost(<PricingPage />, { locale: 'es', t: undefined });
    const section = container.querySelector('section#stack');
    expect(section).not.toHaveTextContent('USD');
    expect(section!.querySelector('[data-byo]')).toHaveTextContent('$9.800 · $29.400 · $71.900');
    expect(section!.querySelectorAll('[data-billed]')).toHaveLength(0);
    expect(section!.querySelector('[data-audience="gold"] [data-plan="basic"] [data-price]')).toHaveTextContent('$77.900');
    expect(section!.querySelector('[data-audience="gold"] [data-plan="basic"]')).toHaveTextContent('Cerca de 150 consultas al mes');
    expect(section).not.toHaveTextContent('$68.100');
  });

  it('opens on the company tab and keeps the other panel in the document, hidden', () => {
    const { container } = renderWithHost(<PricingPage />);
    expect(screen.getByRole('tablist', { name: 'landing.tiers.tabs.label' })).toBeInTheDocument();
    const tabs = screen.getAllByRole('tab').map((tab) => tab.textContent).filter((n) => n?.startsWith('landing.tiers.tabs'));
    expect(tabs).toEqual(['landing.tiers.tabs.gold', 'landing.tiers.tabs.personal', 'landing.tiers.tabs.sovereign']);
    expect(screen.getByRole('tab', { name: 'landing.tiers.tabs.gold' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'landing.tiers.tabs.personal' })).toHaveAttribute('aria-selected', 'false');
    expect(container.querySelector('[data-audience="gold"]')).not.toHaveAttribute('hidden');
    // Hidden, not removed: crawlers still read a person's prices.
    expect(container.querySelector('[data-audience="personal"]')).toHaveAttribute('hidden');
  });

  it('switches every plan price between monthly and annual (12 months for the price of 10)', async () => {
    const user = userEvent.setup();
    const { container } = renderWithHost(<PricingPage />, { locale: 'es', t: undefined });
    const price = () => container.querySelector('[data-audience="gold"] [data-plan="basic"] [data-price]');
    expect(screen.getByRole('radio', { name: /Mensual/ })).toHaveAttribute('aria-checked', 'true');
    expect(price()).toHaveTextContent('$77.900');
    await user.click(screen.getByRole('radio', { name: /Anual/ }));
    expect(price()).toHaveTextContent('$779.000');
    expect(container.querySelector('[data-audience="personal"] [data-plan="max"] [data-price]')).toHaveTextContent('$7.630.000');
    expect(screen.getByRole('radio', { name: /Anual/ })).toHaveTextContent('2 meses gratis');
  });

  it('states once what a general AI chat does not do', () => {
    const { container } = renderWithHost(<PricingPage />);
    expect(container.querySelector('[data-edge]')).toHaveTextContent('landing.tiers.edge');
  });

  it('switches the visible panel when the other tab is picked', async () => {
    const user = userEvent.setup();
    const { container } = renderWithHost(<PricingPage />);
    await user.click(screen.getByRole('tab', { name: 'landing.tiers.tabs.personal' }));
    expect(screen.getByRole('tab', { name: 'landing.tiers.tabs.personal' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'landing.tiers.tabs.gold' })).toHaveAttribute('aria-selected', 'false');
    expect(container.querySelector('[data-audience="personal"]')).not.toHaveAttribute('hidden');
    expect(container.querySelector('[data-audience="gold"]')).toHaveAttribute('hidden');
    await user.click(screen.getByRole('tab', { name: 'landing.tiers.tabs.gold' }));
    expect(container.querySelector('[data-audience="gold"]')).not.toHaveAttribute('hidden');
    expect(container.querySelector('[data-audience="personal"]')).toHaveAttribute('hidden');
  });

  it('puts self-host in a third tab, sold as a license on the client infrastructure', async () => {
    const user = userEvent.setup();
    const { container } = renderWithHost(<PricingPage />);
    const panel = container.querySelector('[data-audience="sovereign"]');
    expect(panel).toHaveAttribute('hidden');
    await user.click(screen.getByRole('tab', { name: 'landing.tiers.tabs.sovereign' }));
    expect(panel).not.toHaveAttribute('hidden');
    expect(container.querySelector('[data-audience="gold"]')).toHaveAttribute('hidden');
    expect(panel).toHaveTextContent('landing.selfHost.license.title');
    expect(panel!.querySelector('[data-license-quote]')).toHaveAttribute('href', '#demo');
  });


  it('arriving with #self-host opens the license tab', () => {
    window.location.hash = '#self-host';
    try {
      renderWithHost(<PricingPage />);
      expect(screen.getByRole('tab', { name: 'landing.tiers.tabs.sovereign' })).toHaveAttribute('aria-selected', 'true');
    } finally {
      window.location.hash = '';
    }
  });

  it('offers a company its own AI and database, in the company panel only', () => {
    const { container } = renderWithHost(<PricingPage />);
    expect(container.querySelectorAll('[data-byo]')).toHaveLength(1);
    const card = container.querySelector('[data-audience="gold"] [data-byo]');
    expect(card).not.toBeNull();
    expect(container.querySelector('[data-audience="personal"] [data-byo]')).toBeNull();
    for (const key of ['eyebrow', 'title', 'body', 'note']) {
      expect(card).toHaveTextContent(`landing.tiers.byo.${key}`);
    }
    for (const item of ['ai', 'db']) {
      for (const key of ['title', 'price', 'body']) {
        expect(card).toHaveTextContent(`landing.tiers.byo.items.${item}.${key}`);
      }
    }
  });

  it('says on every plan, for both audiences, that visitor chat spends the same balance', () => {
    const { container } = renderWithHost(<PricingPage />);
    for (const audience of ['personal', 'gold']) {
      for (const plan of ['basic', 'advanced', 'max']) {
        expect(container.querySelector(`[data-audience="${audience}"] [data-plan="${plan}"]`)).toHaveTextContent(
          `landing.tiers.plans.items.${plan}.ext`,
        );
      }
    }
  });

  it('prices a company\'s own AI and database in dollars in English, pesos beside them', () => {
    const { container } = renderWithHost(<PricingPage />, { locale: 'en', t: undefined });
    const card = container.querySelector('[data-byo]');
    expect(card).toHaveTextContent(/≈ USD 3 · 9 · 22/);
    expect(card).toHaveTextContent(/COP 9,800, COP 29,400 or COP 71,900/);
    expect(card).toHaveTextContent(/≈ USD 15 \(COP 49,000\)/);
  });

  it('points the free tier CTA to the app when signed in', () => {
    renderWithHost(<PricingPage />, { isAuthenticated: true });
    expect(screen.getByRole('link', { name: /landing\.tiers\.items\.free\.cta/ })).toHaveAttribute(
      'href',
      '/es/kb',
    );
  });
});
