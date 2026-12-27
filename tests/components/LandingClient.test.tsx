import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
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


import LandingClient, { isLaunchDay, PRODUCT_HUNT_URL } from '../../src/components/LandingClient';

const assign = vi.fn();
beforeEach(() => {
  assign.mockReset();
  vi.stubGlobal('location', { ...window.location, assign, hash: '' });
});
afterEach(() => vi.unstubAllGlobals());

// doctiling-landing#43: the home is one prompt bar plus the doors to the pages.
describe('LandingClient', () => {
  it('has one h1 and the composer, with search picked first', () => {
    renderWithHost(<LandingClient />);
    const h1s = screen.getAllByRole('heading', { level: 1 });
    expect(h1s).toHaveLength(1);
    expect(h1s[0]).toHaveTextContent('landing.home.title');
    expect(screen.getByRole('button', { name: /landing\.home\.modes\.search/ })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByLabelText('landing.home.inputLabel')).toHaveAttribute('placeholder', 'landing.home.placeholder.search');
  });

  it('leaves the long story to its pages: no plans, contact or FAQ on the home', () => {
    const { container } = renderWithHost(<LandingClient />);
    const ids = Array.from(container.querySelectorAll('section[id]')).map((s) => s.id);
    for (const gone of ['differentiator', 'benchmarks', 'verticals', 'security', 'stack', 'demo', 'faq']) expect(ids).not.toContain(gone);
  });

  it('stays one screen: the app has its own page', () => {
    const { container } = renderWithHost(<LandingClient />);
    expect(container.querySelectorAll('main > section')).toHaveLength(1);
    expect(screen.getByRole('link', { name: 'landing.home.pills.app' })).toHaveAttribute('href', '/es/mobile-app');
  });

  it('opens five doors under the bar: companies, pricing, self-host, guides and the mobile app', () => {
    renderWithHost(<LandingClient />);
    expect(screen.getByRole('link', { name: 'landing.home.pills.enterprise' })).toHaveAttribute('href', '/es/enterprise');
    expect(screen.getByRole('link', { name: 'landing.home.pills.pricing' })).toHaveAttribute('href', '/es/pricing');
    expect(screen.getByRole('link', { name: 'landing.home.pills.selfHost' })).toHaveAttribute('href', '/es/pricing#self-host');
    expect(screen.getByRole('link', { name: 'landing.home.pills.guides' })).toHaveAttribute('href', '/es/verticals');
  });

  it('searches the landing locally and links the hits to their pages', async () => {
    const user = userEvent.setup();
    renderWithHost(<LandingClient />, { locale: 'es', t: undefined });
    await user.type(screen.getByRole('textbox'), 'mcp');
    const results = screen.getByTestId('home-search-results');
    const hrefs = Array.from(results.querySelectorAll('a')).map((a) => a.getAttribute('href'));
    expect(hrefs).toContain('/es/guides/what-is-mcp');
    await user.keyboard('{Enter}');
    expect(assign).toHaveBeenCalledWith(hrefs[0]);
  });

  it('offers the use cases before anything is typed, and steps aside for results', async () => {
    const user = userEvent.setup();
    renderWithHost(<LandingClient />, { locale: 'es', t: undefined });
    const suggested = screen.getByTestId('home-search-suggested');
    const hrefs = Array.from(suggested.querySelectorAll('a')).map((a) => a.getAttribute('href'));
    expect(hrefs).toEqual(USE_CASE_SLUGS.map((s) => `/es/use-cases/${s}`));
    expect(suggested).toHaveTextContent('Casos de uso');
    await user.type(screen.getByRole('textbox'), 'mcp');
    expect(screen.queryByTestId('home-search-suggested')).toBeNull();
    expect(screen.getByTestId('home-search-results')).toBeInTheDocument();
  });

  it('offers support when the search finds nothing', async () => {
    const user = userEvent.setup();
    renderWithHost(<LandingClient />, { locale: 'es', t: undefined });
    await user.type(screen.getByRole('textbox'), 'zzqxw');
    await user.click(screen.getByRole('button', { name: /Prueba en Pregúntame/ }));
    expect(screen.getByRole('button', { name: /^Pregúntame$/ })).toHaveAttribute('aria-pressed', 'true');
  });

  it('hands a new base over to the studio with its name', async () => {
    const user = userEvent.setup();
    renderWithHost(<LandingClient />);
    await user.click(screen.getByRole('button', { name: /landing\.home\.modes\.new/ }));
    await user.type(screen.getByRole('textbox'), 'Contratos de proveedores{Enter}');
    expect(assign).toHaveBeenCalledWith('/es/kb?new=Contratos%20de%20proveedores');
  });

  it('hands a support question over to the studio to be sent there, never answering it here', async () => {
    const user = userEvent.setup();
    renderWithHost(<LandingClient />);
    await user.click(screen.getByRole('button', { name: /landing\.home\.modes\.support/ }));
    await user.type(screen.getByRole('textbox'), '¿Cómo comparto una base?{Enter}');
    expect(assign).toHaveBeenCalledWith('/es/kb?help=%C2%BFC%C3%B3mo%20comparto%20una%20base%3F&send=1');
  });

  describe('Soporte through the support public chat (doctiling-web#544)', () => {
    const endpoint = 'https://studio.example/api/public/chat/slug/agent';
    const ndjson = (events: object[]) =>
      new Response(
        new ReadableStream({
          start(controller) {
            for (const e of events) controller.enqueue(new TextEncoder().encode(`${JSON.stringify(e)}\n`));
            controller.close();
          },
        }),
        { status: 200 },
      );

    it('answers in place, streaming, and never leaves the page', async () => {
      const fetchMock = vi.fn(async () =>
        ndjson([
          { status: 'Thinking', role: 'model' },
          { status: 'Streaming', role: 'model', analysisChunk: 'Abre la base y ve a ' },
          { status: 'Streaming', role: 'model', analysisChunk: 'Compartir [1] doc:mwxt2ku5tsdl1b-mwxt8pao3tpkdd "10. Compartir una base".' },
          { status: 'Streaming', role: 'model', analysisChunk: '\n\n<followups> → ¿Quién ve mis documentos? → ¿Cuánto cuesta? </followups>' },
          { status: 'Done', role: 'model' },
        ]),
      );
      vi.stubGlobal('fetch', fetchMock);
      const user = userEvent.setup();
      renderWithHost(<LandingClient />, { supportChat: { endpoint, docsUrl: 'https://studio.example/es/p/wiki' } });
      await user.click(screen.getByRole('button', { name: /landing\.home\.modes\.support/ }));
      await user.type(screen.getByRole('textbox'), '¿Cómo comparto una base?{Enter}');
      const thread = await screen.findByTestId('home-support-thread');
      await vi.waitFor(() => expect(thread).toHaveTextContent('Abre la base y ve a Compartir 10. Compartir una base.'));
      expect(screen.getByRole('link', { name: '10. Compartir una base' })).toHaveAttribute(
        'href',
        'https://studio.example/es/p/wiki?doc=mwxt2ku5tsdl1b-mwxt8pao3tpkdd',
      );
      expect(thread).not.toHaveTextContent('doc:');
      expect(thread).not.toHaveTextContent('<followups>');
      // The suggested next questions are buttons that ask them.
      const followups = screen.getByTestId('home-support-followups');
      expect(followups).toHaveTextContent('¿Quién ve mis documentos?');
      await user.click(screen.getByRole('button', { name: '¿Cuánto cuesta?' }));
      expect(fetchMock).toHaveBeenCalledTimes(2);
      expect(JSON.parse(String((fetchMock.mock.calls[1] as unknown as [string, RequestInit])[1].body))).toMatchObject({ query: '¿Cuánto cuesta?' });
      // The conversation takes the stage: no hero title, no doors.
      expect(screen.queryByRole('heading', { level: 1 })).toBeNull();
      expect(screen.queryByRole('link', { name: 'landing.home.pills.pricing' })).toBeNull();
      expect(thread).toHaveTextContent('¿Cómo comparto una base?');
      expect(assign).not.toHaveBeenCalled();
      const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
      expect(url).toBe(endpoint);
      const body = JSON.parse(String(init.body));
      expect(body).toMatchObject({ query: '¿Cómo comparto una base?', history: [], locale: 'es' });
      expect(body.visitorId).toMatch(/^[A-Za-z0-9_-]{8,64}$/);
      expect(screen.getByRole('textbox')).toHaveValue('');
      // The studio stays one click away, with the last question.
      await vi.waitFor(() =>
        expect(screen.getByRole('link', { name: /landing\.home\.support\.continue/ })).toHaveAttribute(
          'href',
          `/es/kb?help=${encodeURIComponent('¿Cuánto cuesta?')}&send=1`,
        ),
      );
      // A new conversation brings the hero back.
      await user.click(screen.getByRole('button', { name: /landing\.home\.support\.newChat/ }));
      expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    });

    it('says so when the visitor asked too often', async () => {
      vi.stubGlobal('fetch', vi.fn(async () => Response.json({ error: 'rate_limited' }, { status: 429 })));
      const user = userEvent.setup();
      renderWithHost(<LandingClient />, { supportChat: { endpoint } });
      await user.click(screen.getByRole('button', { name: /landing\.home\.modes\.support/ }));
      await user.type(screen.getByRole('textbox'), 'hola{Enter}');
      expect(await screen.findByText('landing.home.support.rateLimited')).toBeInTheDocument();
    });
  });

  it('keeps the header to two menus and two pages, and starts free at the sign-in', () => {
    const { container } = renderWithHost(<LandingClient />);
    expect(screen.getByText('landing.nav.links.product')).toBeInTheDocument();
    expect(screen.getByText('landing.nav.resources')).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'landing.nav.links.how' })[0]).toHaveAttribute('href', '/es/product');
    expect(screen.getByRole('link', { name: 'landing.nav.links.enterprise' })).toHaveAttribute('href', '/es/enterprise');
    expect(screen.getByRole('link', { name: 'landing.nav.links.stack' })).toHaveAttribute('href', '/es/pricing');
    expect(screen.getByRole('link', { name: 'landing.nav.links.selfHost' })).toHaveAttribute('href', '/es/pricing#self-host');
    expect(screen.getByRole('link', { name: 'landing.nav.links.faq' })).toHaveAttribute('href', '/es/faq');
    expect(screen.getByRole('link', { name: 'landing.hero.ctaPrimary' })).toHaveAttribute('href', '/es/signin');
    expect(container.querySelector('a[href="#demo"]')).toBeNull();
  });

  it('swaps the start for an app link when signed in', () => {
    renderWithHost(<LandingClient />, { isAuthenticated: true });
    expect(screen.getAllByRole('link', { name: /landing\.nav\.openApp/ })[0]).toHaveAttribute('href', '/es/kb');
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

  it('links the footer to every use-case and comparison page so none is an orphan', () => {
    renderWithHost(<LandingClient />);
    for (const slug of USE_CASE_SLUGS) {
      expect(screen.getByRole('link', { name: `landing.footer.useCases.${slug}` })).toHaveAttribute(
        'href',
        `/es/use-cases/${slug}`,
      );
    }
    for (const slug of COMPARE_SLUGS) {
      expect(screen.getByRole('link', { name: `landing.footer.compare.${slug}` })).toHaveAttribute(
        'href',
        `/es/compare/${slug}`,
      );
    }
    for (const slug of GUIDE_SLUGS) {
      expect(screen.getByRole('link', { name: `landing.footer.guides.${slug}` })).toHaveAttribute(
        'href',
        `/es/guides/${slug}`,
      );
    }
  });

  it('lists pricing in the footer', () => {
    renderWithHost(<LandingClient />);
    expect(screen.getByRole('link', { name: 'landing.nav.links.pricing' })).toHaveAttribute('href', '/es/pricing');
  });
});

describe('Product Hunt launch notice', () => {
  it('is on only from 2026-12-15 00:00 PT for two days', () => {
    expect(isLaunchDay(Date.parse('2026-12-15T07:59:59Z'))).toBe(false);
    expect(isLaunchDay(Date.parse('2026-12-15T08:00:00Z'))).toBe(true);
    expect(isLaunchDay(Date.parse('2026-12-16T20:00:00Z'))).toBe(true);
    expect(isLaunchDay(Date.parse('2026-12-17T08:00:00Z'))).toBe(false);
  });

  it('points the notice at the launch on launch day', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-15T15:00:00Z'));
    renderWithHost(<LandingClient />);
    expect(screen.getByRole('link', { name: /landing\.home\.productHunt/ })).toHaveAttribute('href', PRODUCT_HUNT_URL);
    expect(screen.queryByText(/landing\.home\.notice/)).not.toBeInTheDocument();
    vi.useRealTimers();
  });

  it('keeps the usual notice any other day', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-11T15:00:00Z'));
    renderWithHost(<LandingClient />);
    expect(screen.getByText(/landing\.home\.notice/)).toBeInTheDocument();
    expect(screen.queryByText(/landing\.home\.productHunt/)).not.toBeInTheDocument();
    vi.useRealTimers();
  });

  it('links Doctiling Academy from the top navigation when the host gives its address (spec landing 010)', () => {
    renderWithHost(<LandingClient />, { academyUrl: 'https://doctiling.academy' });
    const link = screen.getAllByRole('link', { name: /landing\.nav\.academy/ })[0];
    expect(link.getAttribute('href')).toContain('utm_campaign=nav');
    expect(link).toHaveAttribute('target', '_blank');
  });

  it('does not mention the academy without its address', () => {
    renderWithHost(<LandingClient />);
    expect(screen.queryByRole('link', { name: /landing\.nav\.academy/ })).toBeNull();
  });
});
