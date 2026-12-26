import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithHost } from './helpers/host';

class IntersectionObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}
vi.stubGlobal('IntersectionObserver', IntersectionObserverMock);

import { MOBILE_APP_ID, STORE_APPS } from '../src/apps';
import { SOCIAL_PROFILES } from '../src/social';
import { MobileAppSection } from '../src/components/MobileAppSection';
import { LandingFooter } from '../src/components/LandingFooter';
import LandingClient from '../src/components/LandingClient';
import ConnectPageClient from '../src/components/ConnectPageClient';
import { landingHomeJsonLd } from '../src/seo';
import { llmsTxt } from '../src/llms';

const footerProps = { locale: 'es', isAuthed: false, appHref: '/app', signinHref: '/signin' };

describe('the published mobile app', () => {
  it('links both stores with an accessible name, in a new tab', () => {
    renderWithHost(<MobileAppSection />);
    for (const { key, label, url } of STORE_APPS) {
      const link = screen.getByRole('link', { name: `landing.apps.stores.${key} ${label}` });
      expect(link).toHaveAttribute('href', url);
      expect(link).toHaveAttribute('target', '_blank');
      expect(link.querySelector(`[data-brand="${key}"]`)).not.toBeNull();
    }
  });

  it.each(['es', 'en'] as const)('shows captures that ship with the package (%s)', (locale) => {
    const { container } = renderWithHost(<MobileAppSection />, { locale });
    const shots = Array.from(container.querySelectorAll('img')).map((i) => i.getAttribute('src') ?? '');
    expect(shots).toHaveLength(2);
    for (const src of shots) {
      expect(src).toContain(`-${locale}.webp`);
      expect(existsSync(resolve(process.cwd(), `public${src}`)), src).toBe(true);
    }
  });

  it('is on the home, where the search and the menus point', () => {
    const { container } = renderWithHost(<LandingClient />);
    expect(container.querySelector(`section#${MOBILE_APP_ID}`)).not.toBeNull();
    expect(screen.getByRole('link', { name: 'landing.home.pills.app' })).toHaveAttribute('href', `/es/landing#${MOBILE_APP_ID}`);
  });

  it('tells search engines and LLMs about each store', () => {
    const ld = landingHomeJsonLd({ siteUrl: 'https://x.test', locale: 'es' }) as { '@graph': Array<Record<string, unknown>> };
    const apps = ld['@graph'].filter((n) => n['@type'] === 'MobileApplication');
    expect(apps.map((a) => a.installUrl)).toEqual(STORE_APPS.map((a) => a.url));
    for (const { url } of STORE_APPS) expect(llmsTxt()).toContain(url);
  });
});

describe('social icons', () => {
  it('draws the mark of each network in the site footer', () => {
    renderWithHost(<LandingFooter {...footerProps} />);
    const list = screen.getByRole('list', { name: 'landing.footer.social' });
    for (const { icon, label } of SOCIAL_PROFILES) {
      expect(within(list).getByRole('link', { name: label }).querySelector(`[data-brand="${icon}"]`)).not.toBeNull();
    }
  });

  it('are on the inner pages too', () => {
    renderWithHost(<ConnectPageClient />);
    expect(screen.getByRole('list', { name: 'landing.footer.social' })).toBeInTheDocument();
  });
});

describe('search results', () => {
  it('highlights the match, announces the count and clears with Escape', async () => {
    const user = userEvent.setup();
    renderWithHost(<LandingClient />, { t: undefined });
    await user.type(screen.getByRole('textbox'), 'precio');
    const results = screen.getByTestId('home-search-results');
    expect(results.querySelector('strong')?.textContent?.toLowerCase()).toContain('precio');
    expect(screen.getByRole('status')).toHaveTextContent(/^\d+ resultados$/);
    await user.keyboard('{Escape}');
    expect(screen.getByRole('textbox')).toHaveValue('');
    expect(screen.getByTestId('home-search-suggested')).toBeInTheDocument();
  });

  it('sends host pages to the host route, not to a landing page', async () => {
    const user = userEvent.setup();
    renderWithHost(<LandingClient />, { t: undefined, routes: { signin: 'https://studio.example/es/signin' } });
    await user.type(screen.getByRole('textbox'), 'login');
    const hrefs = Array.from(screen.getByTestId('home-search-results').querySelectorAll('a')).map((a) => a.getAttribute('href'));
    expect(hrefs).toContain('https://studio.example/es/signin');
  });
});
