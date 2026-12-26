'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  BookOpenCheck,
  Briefcase,
  ChevronDown,
  CircleHelp,
  Files,
  PieChart,
  Plug,
  Server,
  Smartphone,
  Workflow,
} from 'lucide-react';
import { useLandingHost } from '../host';
import { Button } from '@doctiling/ui/atoms/button';
import { Display } from '@doctiling/ui/atoms/typography';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@doctiling/ui/molecules/dropdown-menu';
import { SELF_HOST_HASH } from './TiersSection';
import { LandingFooter } from './LandingFooter';
import { HomeComposer, HomeDoors } from './HomeComposer';
import { AcademyLink } from './AcademyLink';
import { MobileAppSection } from './MobileAppSection';
import { MOBILE_APP_ID } from '../apps';

const SECTION = 'mx-auto max-w-7xl px-5 sm:px-6 lg:px-10';
const MENU_ICON = 'size-4 text-primary';
const NAV_LINK =
  'whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium text-foreground/75 transition-colors hover:bg-card hover:text-foreground';

// The home is one prompt bar (doctiling-landing#43): create a base, search the site or ask
// support. The long story lives on its own pages (/product, /enterprise, /pricing, /faq…),
// one click away from the doors under the bar.
// Product Hunt launch (2026-12-15, 00:01 PT): the notice above the title points there for two days.
// Decided in the browser after hydration, so a cached page never shows it on the wrong day.
export const PRODUCT_HUNT_URL =
  'https://www.producthunt.com/posts/doctiling?utm_source=doctiling&utm_medium=landing&utm_campaign=launch-2026-12';
export const LAUNCH_WINDOW = { from: Date.parse('2026-12-15T08:00:00Z'), to: Date.parse('2026-12-17T08:00:00Z') };

export function isLaunchDay(now: number): boolean {
  return now >= LAUNCH_WINDOW.from && now < LAUNCH_WINDOW.to;
}

function useLaunchDay(): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => setOn(isLaunchDay(Date.now())), []);
  return on;
}

export default function LandingClient() {
  const { t, locale, isAuthenticated: isAuthed, href } = useLandingHost();
  const signinHref = href('signin');
  const appHref = href('app');
  // A support conversation takes the stage: the hero and the doors step aside.
  const [chatting, setChatting] = useState(false);
  const launchDay = useLaunchDay();

  return (
    <main className="relative isolate flex min-h-svh flex-col overflow-hidden">
      {/* NAV — two menus, two pages, one CTA */}
      <header className="sticky top-0 z-30 border-b border-border/70 bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70">
        <div className={`${SECTION} flex h-16 items-center justify-between gap-4`}>
          <Link href={`/${locale}/landing`} className="flex shrink-0 items-center gap-2.5">
            <svg viewBox="0 0 512 512" className="h-7 w-7 shrink-0" role="img" aria-label={t('landing.nav.brand')}>
              <rect width="512" height="512" rx="112" fill="#EBECEF" />
              <rect x="75" y="75" width="168" height="168" rx="30" fill="#2C3D4E" />
              <rect x="269" y="75" width="168" height="168" rx="30" fill="#798A75" />
              <rect x="75" y="269" width="168" height="168" rx="30" fill="#B0B7A8" />
              <rect x="269" y="269" width="168" height="168" rx="30" fill="#BE4037" />
            </svg>
            <span className="font-display text-xl tracking-tight">{t('landing.nav.brand')}</span>
          </Link>
          <nav className="hidden items-center gap-1 lg:flex">
            <DropdownMenu>
              <DropdownMenuTrigger className={`${NAV_LINK} inline-flex items-center gap-1 outline-none`}>
                {t('landing.nav.links.product')} <ChevronDown className="size-3.5" aria-hidden="true" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="rounded-xl">
                <DropdownMenuItem asChild>
                  <Link href={`/${locale}/product`}>
                    <Workflow className={MENU_ICON} aria-hidden="true" />
                    {t('landing.nav.links.how')}
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href={`/${locale}/documents`}>
                    <Files className={MENU_ICON} aria-hidden="true" />
                    {t('landing.nav.links.docTypes')}
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href={`/${locale}/documents#agent-output`}>
                    <PieChart className={MENU_ICON} aria-hidden="true" />
                    {t('landing.nav.links.agentOutput')}
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href={`/${locale}/connect`}>
                    <Plug className={MENU_ICON} aria-hidden="true" />
                    {t('landing.nav.links.connect')}
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href={`/${locale}/verticals`}>
                    <Briefcase className={MENU_ICON} aria-hidden="true" />
                    {t('landing.nav.links.verticals')}
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href={`/${locale}/landing#${MOBILE_APP_ID}`}>
                    <Smartphone className={MENU_ICON} aria-hidden="true" />
                    {t('landing.nav.links.app')}
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Link href={`/${locale}/enterprise`} className={NAV_LINK}>
              {t('landing.nav.links.enterprise')}
            </Link>
            <Link href={`/${locale}/pricing`} className={NAV_LINK}>
              {t('landing.nav.links.stack')}
            </Link>
            <DropdownMenu>
              <DropdownMenuTrigger className={`${NAV_LINK} inline-flex items-center gap-1 outline-none`}>
                {t('landing.nav.resources')} <ChevronDown className="size-3.5" aria-hidden="true" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="rounded-xl">
                <DropdownMenuItem asChild>
                  <Link href={`/${locale}/documents#evidence`}>
                    <BookOpenCheck className={MENU_ICON} aria-hidden="true" />
                    {t('landing.nav.links.evidence')}
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href={`/${locale}/pricing${SELF_HOST_HASH}`}>
                    <Server className={MENU_ICON} aria-hidden="true" />
                    {t('landing.nav.links.selfHost')}
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href={`/${locale}/faq`}>
                    <CircleHelp className={MENU_ICON} aria-hidden="true" />
                    {t('landing.nav.links.faq')}
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <AcademyLink placement="nav" className={`${NAV_LINK} inline-flex items-center gap-1`}>
              {t('landing.nav.academy')} <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </AcademyLink>
          </nav>
          <div className="flex shrink-0 items-center gap-2">
            <div
              role="group"
              aria-label="language"
              className="hidden items-center overflow-hidden rounded-full border border-border bg-card p-0.5 text-[11px] font-semibold uppercase tracking-wider sm:inline-flex"
            >
              <Link
                href="/en/landing"
                aria-current={locale === 'en' ? 'true' : undefined}
                className={`rounded-full px-2.5 py-1 transition-colors ${
                  locale === 'en' ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                EN
              </Link>
              <Link
                href="/es/landing"
                aria-current={locale === 'es' ? 'true' : undefined}
                className={`rounded-full px-2.5 py-1 transition-colors ${
                  locale === 'es' ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                ES
              </Link>
            </div>
            {isAuthed ? (
              <Button asChild variant="pill" size="pill-sm">
                <Link href={appHref}>
                  {t('landing.nav.openApp')} <ArrowUpRight className="size-3.5" />
                </Link>
              </Button>
            ) : (
              <>
                <Link
                  href={signinHref}
                  className="hidden whitespace-nowrap px-2 text-sm font-medium text-foreground/75 transition-colors hover:text-foreground md:inline lg:hidden xl:inline"
                >
                  {t('landing.nav.signin')}
                </Link>
                <Button asChild variant="pill" size="pill-sm">
                  <Link href={signinHref}>{t('landing.hero.ctaPrimary')}</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      <section className="landing-grid relative flex-1">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,hsl(var(--primary)/0.12),transparent_60%)]" />
        <div className="mx-auto flex w-full max-w-4xl flex-col items-center px-5 py-14 sm:px-6 sm:py-20 lg:py-24">
          {!chatting && (
          <>
          {launchDay ? (
            <a
              href={PRODUCT_HUNT_URL}
              target="_blank"
              rel="noopener"
              className="landing-enter mb-7 rounded-full border border-primary/40 bg-card px-4 py-1.5 text-center text-sm text-foreground transition-colors hover:border-primary"
            >
              {t('landing.home.productHunt')} →
            </a>
          ) : (
            <Link
              href={`/${locale}/pricing`}
              className="landing-enter mb-7 rounded-full border border-border bg-card px-4 py-1.5 text-center text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              {t('landing.home.notice')} →
            </Link>
          )}
          <h1 className="landing-enter" style={{ animationDelay: '80ms' }}>
            <Display as="span" className="block text-balance text-center leading-[1.04] sm:text-6xl lg:text-[4.25rem]">
              {t('landing.home.title')}
            </Display>
          </h1>
          <p
            className="landing-enter mt-5 max-w-2xl text-balance text-center text-lg leading-relaxed text-muted-foreground"
            style={{ animationDelay: '160ms' }}
          >
            {t('landing.home.lede')}
          </p>
          </>
          )}
          <div className={chatting ? 'w-full' : 'landing-enter mt-10 w-full'} style={chatting ? undefined : { animationDelay: '240ms' }}>
            <HomeComposer onChattingChange={setChatting} />
          </div>
          {!chatting && (
            <div className="landing-enter mt-12" style={{ animationDelay: '320ms' }}>
              <HomeDoors />
            </div>
          )}
          {!chatting && (
            <AcademyLink
              placement="home"
              className="landing-enter mt-10 rounded-full border border-border bg-card px-4 py-1.5 text-center text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              {t('landing.academy.home')} →
            </AcademyLink>
          )}
        </div>
      </section>

      {/* A conversation reads like a chat: nothing under it but the bar. */}
      {!chatting && <MobileAppSection />}
      {!chatting && <LandingFooter locale={locale} isAuthed={isAuthed} appHref={appHref} signinHref={signinHref} />}
    </main>
  );
}
