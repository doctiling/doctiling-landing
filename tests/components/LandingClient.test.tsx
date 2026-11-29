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

import LandingClient from '../../src/components/LandingClient';

describe('LandingClient', () => {
  it('asks a signed-out visitor for one field in the hero (invitation-only)', () => {
    renderWithHost(<LandingClient />);
    expect(screen.getByLabelText('landing.hero.access.emailLabel')).toBeInTheDocument();
  });

  it('swaps the hero capture for an app link when signed in', () => {
    renderWithHost(<LandingClient />, { isAuthenticated: true });
    expect(screen.queryByLabelText('landing.hero.access.emailLabel')).not.toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /landing\.nav\.openApp/ })[0]).toHaveAttribute(
      'href',
      '/es/kb',
    );
  });

  it('a company asks for a quote; a person buys a plan online in the shared studio', async () => {
    const user = userEvent.setup();
    const { container } = renderWithHost(<LandingClient />);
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
    for (const tier of ['free', 'gold', 'platinum']) {
      expect(
        screen.getByRole('link', { name: new RegExp(`landing\\.tiers\\.items\\.${tier}\\.cta`) }),
      ).toHaveAttribute('href', '#demo');
    }
    expect(container.querySelector('[data-audience="gold"] [data-buy]')).toBeNull();
  });

  it('prices a person and a company apart, each panel with its own three plan prices', () => {
    const { container } = renderWithHost(<LandingClient />);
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
    const { container } = renderWithHost(<LandingClient />, { locale: 'en', t: undefined });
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
    const { container } = renderWithHost(<LandingClient />, { locale: 'es', t: undefined });
    const section = container.querySelector('section#stack');
    expect(section).not.toHaveTextContent('USD');
    expect(section!.querySelector('[data-byo]')).toHaveTextContent('$9.800 · $29.400 · $71.900');
    expect(section!.querySelectorAll('[data-billed]')).toHaveLength(0);
    expect(section!.querySelector('[data-audience="gold"] [data-plan="basic"] [data-price]')).toHaveTextContent('$77.900');
    expect(section!.querySelector('[data-audience="gold"] [data-plan="basic"]')).toHaveTextContent('Cerca de 150 consultas al mes');
    expect(section).not.toHaveTextContent('$68.100');
  });

  it('opens on the company tab and keeps the other panel in the document, hidden', () => {
    const { container } = renderWithHost(<LandingClient />);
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
    const { container } = renderWithHost(<LandingClient />, { locale: 'es', t: undefined });
    const price = () => container.querySelector('[data-audience="gold"] [data-plan="basic"] [data-price]');
    expect(screen.getByRole('radio', { name: /Mensual/ })).toHaveAttribute('aria-checked', 'true');
    expect(price()).toHaveTextContent('$77.900');
    await user.click(screen.getByRole('radio', { name: /Anual/ }));
    expect(price()).toHaveTextContent('$779.000');
    expect(container.querySelector('[data-audience="personal"] [data-plan="max"] [data-price]')).toHaveTextContent('$7.630.000');
    expect(screen.getByRole('radio', { name: /Anual/ })).toHaveTextContent('2 meses gratis');
  });

  it('states once what a general AI chat does not do', () => {
    const { container } = renderWithHost(<LandingClient />);
    expect(container.querySelector('[data-edge]')).toHaveTextContent('landing.tiers.edge');
  });

  it('switches the visible panel when the other tab is picked', async () => {
    const user = userEvent.setup();
    const { container } = renderWithHost(<LandingClient />);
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
    const { container } = renderWithHost(<LandingClient />);
    const panel = container.querySelector('[data-audience="sovereign"]');
    expect(panel).toHaveAttribute('hidden');
    await user.click(screen.getByRole('tab', { name: 'landing.tiers.tabs.sovereign' }));
    expect(panel).not.toHaveAttribute('hidden');
    expect(container.querySelector('[data-audience="gold"]')).toHaveAttribute('hidden');
    expect(panel).toHaveTextContent('landing.selfHost.license.title');
    expect(panel!.querySelector('[data-license-quote]')).toHaveAttribute('href', '#demo');
  });

  it('the nav self-host link opens the license tab on this page', () => {
    renderWithHost(<LandingClient />);
    expect(screen.getByRole('link', { name: 'landing.nav.links.selfHost' })).toHaveAttribute('href', '#self-host');
  });

  it('arriving with #self-host opens the license tab', () => {
    window.location.hash = '#self-host';
    try {
      renderWithHost(<LandingClient />);
      expect(screen.getByRole('tab', { name: 'landing.tiers.tabs.sovereign' })).toHaveAttribute('aria-selected', 'true');
    } finally {
      window.location.hash = '';
    }
  });

  it('keeps top-ups off the home page: one line under the plans points to /pricing', () => {
    const { container } = renderWithHost(<LandingClient />);
    expect(container.querySelector('[data-pack]')).toBeNull();
    expect(screen.getByText('landing.tiers.topups.teaser')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /landing\.tiers\.topups\.teaserLink/ })).toHaveAttribute(
      'href',
      '/es/pricing#top-ups',
    );
  });

  it('moves what the price is made of, billing and the fine print to /pricing', () => {
    const { container } = renderWithHost(<LandingClient />);
    expect(screen.queryByText('landing.tiers.parts.title')).not.toBeInTheDocument();
    expect(container.querySelector('[data-billing]')).toBeNull();
    expect(container.querySelector('[data-disclaimer]')).toBeNull();
    expect(screen.getByRole('link', { name: /landing\.tiers\.finePrintTitle/ })).toHaveAttribute('href', '/es/pricing#fine-print');
  });

  it('offers a company its own AI and database, in the company panel only', () => {
    const { container } = renderWithHost(<LandingClient />);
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
    const { container } = renderWithHost(<LandingClient />);
    for (const audience of ['personal', 'gold']) {
      for (const plan of ['basic', 'advanced', 'max']) {
        expect(container.querySelector(`[data-audience="${audience}"] [data-plan="${plan}"]`)).toHaveTextContent(
          `landing.tiers.plans.items.${plan}.ext`,
        );
      }
    }
  });

  it('prices a company\'s own AI and database in dollars in English, pesos beside them', () => {
    const { container } = renderWithHost(<LandingClient />, { locale: 'en', t: undefined });
    const card = container.querySelector('[data-byo]');
    expect(card).toHaveTextContent(/≈ USD 3 · 9 · 22/);
    expect(card).toHaveTextContent(/COP 9,800, COP 29,400 or COP 71,900/);
    expect(card).toHaveTextContent(/≈ USD 15 \(COP 49,000\)/);
  });

  it('points the free tier CTA to the app when signed in', () => {
    renderWithHost(<LandingClient />, { isAuthenticated: true });
    expect(screen.getByRole('link', { name: /landing\.tiers\.items\.free\.cta/ })).toHaveAttribute(
      'href',
      '/es/kb',
    );
  });

  it('answers the pricing FAQ with the AI balance, not a price per query', async () => {
    const user = userEvent.setup();
    renderWithHost(<LandingClient />, { locale: 'es', t: undefined });
    await user.click(screen.getByRole('button', { name: /cuánto cuesta|precio/i }));
    const answer = screen.getByText(/Depende de si eres una persona o una empresa/);
    expect(answer).toHaveTextContent('$68.100');
    expect(answer).toHaveTextContent('$20.000');
    expect(answer).not.toHaveTextContent('por consulta');
  });

  it('reveals an FAQ answer when its question is clicked', async () => {
    const user = userEvent.setup();
    renderWithHost(<LandingClient />);
    expect(screen.queryByText('landing.faq.items.grounded.a')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /landing\.faq\.items\.grounded\.q/ }));
    expect(screen.getByText('landing.faq.items.grounded.a')).toBeInTheDocument();
  });

  it('keeps the header to two menus and three plain-language anchors, no pitch deck', () => {
    const { container } = renderWithHost(<LandingClient />);
    expect(screen.getByText('landing.nav.links.product')).toBeInTheDocument();
    expect(screen.getByText('landing.nav.resources')).toBeInTheDocument();
    expect(screen.getAllByText('landing.nav.links.verticals').length).toBeGreaterThan(0);
    expect(screen.getByText('landing.nav.links.selfHost')).toBeInTheDocument();
    expect(screen.getByText('landing.nav.links.faq')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'landing.nav.links.how' })).toHaveAttribute('href', '#differentiator');
    expect(screen.getByRole('link', { name: 'landing.nav.links.security' })).toHaveAttribute('href', '#security');
    expect(screen.getByRole('link', { name: 'landing.nav.links.stack' })).toHaveAttribute('href', '#stack');
    expect(container.querySelector('a[href*="Pitch-Deck"]')).toBeNull();
  });

  it('gives the hero one action, three short benefits and one way to see it work', () => {
    renderWithHost(<LandingClient />);
    for (const b of ['b1', 'b2', 'b3']) expect(screen.getByText(`landing.hero.bullets.${b}`)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /landing\.hero\.ctaDemo/ })).toHaveAttribute('href', '#differentiator');
    for (const gone of ['ctaSelfHost', 'ctaParadigm', 'ctaSecondary', 'lede', 'lede2', 'ledeStrong']) {
      expect(screen.queryByText(`landing.hero.${gone}`)).not.toBeInTheDocument();
    }
  });

  it('the hero shows the live chat demo (the video short moved out of the hero)', () => {
    const { container } = renderWithHost(<LandingClient />);
    expect(container.querySelector('iframe')).toBeNull();
    expect(screen.getByLabelText('landing.heroDemo.label')).toBeInTheDocument();
    expect(screen.getByText('landing.heroDemo.scripts.legal.u1')).toBeInTheDocument();
    expect(container.querySelector('section#differentiator')).not.toBeNull();
    expect(container.querySelector('section#video')).toBeNull();
    // The MCP hub diagram moved to the interfaces section — and that section moved to /connect.
    expect(container.querySelector('#anywhere svg[aria-label="landing.connect.diagramAlt"]')).toBeNull();
  });

  it('tells one story: differentiator, proof, sectors, security, prices, contact; the technical sections live on their own pages', () => {
    const { container } = renderWithHost(<LandingClient />);
    const ids = Array.from(container.querySelectorAll('section[id]')).map((s) => s.id);
    for (const gone of ['paradigm', 'compare', 'evidence', 'control', 'platform', 'anywhere']) expect(ids).not.toContain(gone);
    const order = ['differentiator', 'benchmarks', 'verticals', 'security', 'stack', 'demo', 'faq'];
    for (const id of order) expect(ids).toContain(id);
    expect(order.map((id) => ids.indexOf(id))).toEqual([...order.map((id) => ids.indexOf(id))].sort((a, b) => a - b));
  });

  it('proves with three measured claims that link to the method, and no strip of numbers under the hero', () => {
    renderWithHost(<LandingClient />);
    expect(screen.queryByText('landing.proof.label')).not.toBeInTheDocument();
    for (const key of ['cites', 'small', 'edit']) {
      expect(screen.getByText(`landing.proof.items.${key}.text`)).toBeInTheDocument();
    }
    const method = screen.getAllByRole('link', { name: /landing\.proof\.link/ });
    expect(method).toHaveLength(3);
    for (const link of method) expect(link).toHaveAttribute('href', '/es/documents#benchmarks');
  });

  it('keeps the header to the brand name so the tagline never collides with the nav links', () => {
    renderWithHost(<LandingClient />);
    expect(screen.queryByText('landing.nav.tagline')).not.toBeInTheDocument();
  });

  it('marks the footer so the sticky CTA can detect it and hide itself', () => {
    const { container } = renderWithHost(<LandingClient />);
    expect(container.querySelector('#site-footer')).toBeInTheDocument();
  });

  it('links the footer to the five legal pages (spec 040, FR-006, SC-007)', () => {
    renderWithHost(<LandingClient />);
    expect(screen.getByRole('link', { name: 'landing.footer.links.privacy' })).toHaveAttribute(
      'href',
      '/es/privacy',
    );
    expect(
      screen.getByRole('link', { name: 'landing.footer.links.dataProcessing' }),
    ).toHaveAttribute('href', '/es/data-processing');
    expect(screen.getByRole('link', { name: 'landing.footer.links.cookies' })).toHaveAttribute(
      'href',
      '/es/cookies',
    );
    expect(screen.getByRole('link', { name: 'landing.footer.links.terms' })).toHaveAttribute(
      'href',
      '/es/terms',
    );
    expect(screen.getByRole('link', { name: 'landing.footer.links.security' })).toHaveAttribute(
      'href',
      '/es/security',
    );
  });
  it('puts the searched phrase inside the single h1, ahead of the claim', () => {
    renderWithHost(<LandingClient />);
    const h1s = screen.getAllByRole('heading', { level: 1 });
    expect(h1s).toHaveLength(1);
    expect(h1s[0].textContent?.startsWith('landing.hero.eyebrow')).toBe(true);
    expect(h1s[0]).toHaveTextContent('landing.hero.titleLine1');
  });

  it('links the footer to every use-case and comparison page so none is an orphan', () => {
    renderWithHost(<LandingClient />);
    for (const slug of USE_CASE_SLUGS) {
      expect(screen.getByRole('link', { name: `landing.footer.useCases.${slug}` })).toHaveAttribute(
        'href',
        `/es/use-cases/${slug}`,
      );
    }
    for (const slug of COMPARE_SLUGS) {
      expect(screen.getByRole('link', { name: `comparePage.items.${slug}.h1` })).toHaveAttribute(
        'href',
        `/es/compare/${slug}`,
      );
    }
    for (const slug of GUIDE_SLUGS) {
      expect(screen.getByRole('link', { name: `guidesPage.items.${slug}.h1` })).toHaveAttribute(
        'href',
        `/es/guides/${slug}`,
      );
    }
  });

  it('keeps sectors to one line of chips: each to its use case, and the way to /verticals', () => {
    const { container } = renderWithHost(<LandingClient />);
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

  it('opens the FAQ with the number-one objection: how it differs from a general AI chat', () => {
    renderWithHost(<LandingClient />);
    const questions = screen.getAllByRole('button', { name: /landing\.faq\.items\..*\.q/ });
    expect(questions[0]).toHaveTextContent('landing.faq.items.grounded.q');
  });

  it('lists pricing in the resources menu and the footer', () => {
    renderWithHost(<LandingClient />);
    const links = screen.getAllByRole('link', { name: 'landing.nav.links.pricing' });
    expect(links.length).toBe(2);
    for (const l of links) expect(l).toHaveAttribute('href', '/es/pricing');
  });

});
