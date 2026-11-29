'use client';

import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Check, ChevronDown, Mail } from 'lucide-react';
import { useLandingHost } from '../host';
import { Button } from '@doctiling/ui/atoms/button';
import { Display, H2, MiniTitle } from '@doctiling/ui/atoms/typography';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@doctiling/ui/molecules/dropdown-menu';
import { ContactSection } from './ContactSection';
import { HeroAccessForm } from './HeroAccessForm';
import { StickyCta } from './StickyCta';
import { FaqSection } from './FaqSection';
import { ProofSection } from './ProofSection';
import { SecuritySection } from './SecuritySection';
import { VerticalsSection } from './VerticalsSection';
import { SELF_HOST_HASH, TiersSection } from './TiersSection';
import { LandingFooter } from './LandingFooter';
import { Reveal } from './Reveal';
import { HeroChatDemo } from './HeroChatDemo';
import { DifferentiatorSection } from './DifferentiatorSection';

const INTEGRATION_KEYS = ['corp', 'enterprise', 'agents'] as const;
const HERO_BULLETS = ['b1', 'b2', 'b3'] as const;

const SECTION = 'mx-auto max-w-7xl px-5 sm:px-6 lg:px-10';
const NAV_LINK =
  'whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium text-foreground/75 transition-colors hover:bg-card hover:text-foreground';

export default function LandingClient() {
  const { t, locale, isAuthenticated: isAuthed, features, href } = useLandingHost();
  const INTEGRATIONS_ENABLED = features.integrations;
  const signinHref = href('signin');
  const appHref = href('app');
  // The self-host license is the third pricing tab on this page (TiersSection opens it from the hash).
  const selfHostHref = SELF_HOST_HASH;
  const supportEmail = t('landing.footer.support.email');
  const supportHref = `mailto:${supportEmail}`;
  // Invitation-only: anonymous visitors are funneled to the demo-request form
  // rather than straight to sign-in (a non-approved email can't get in yet).
  const requestAccessHref = isAuthed ? appHref : '#demo';

  return (
    <main className="relative isolate overflow-hidden">
      {/* NAV — two menus, three anchors, one CTA */}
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
                  <Link href={`/${locale}/documents`}>{t('landing.nav.links.docTypes')}</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href={`/${locale}/documents#agent-output`}>{t('landing.nav.links.agentOutput')}</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href={`/${locale}/connect`}>{t('landing.nav.links.connect')}</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href={`/${locale}/verticals`}>{t('landing.nav.links.verticals')}</Link>
                </DropdownMenuItem>
                {INTEGRATIONS_ENABLED && (
                  <DropdownMenuItem asChild>
                    <a href="#integrations">{t('landing.nav.links.integrations')}</a>
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
            <a href="#differentiator" className={NAV_LINK}>
              {t('landing.nav.links.how')}
            </a>
            <a href="#security" className={NAV_LINK}>
              {t('landing.nav.links.security')}
            </a>
            <a href="#stack" className={NAV_LINK}>
              {t('landing.nav.links.stack')}
            </a>
            <DropdownMenu>
              <DropdownMenuTrigger className={`${NAV_LINK} inline-flex items-center gap-1 outline-none`}>
                {t('landing.nav.resources')} <ChevronDown className="size-3.5" aria-hidden="true" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="rounded-xl">
                <DropdownMenuItem asChild>
                  <Link href={`/${locale}/documents#evidence`}>{t('landing.nav.links.evidence')}</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  {/* A native anchor: the hash change must fire `hashchange` to open the tab. */}
                  <a href={selfHostHref}>{t('landing.nav.links.selfHost')}</a>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href={`/${locale}/pricing`}>{t('landing.nav.links.pricing')}</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <a href="#faq">{t('landing.nav.links.faq')}</a>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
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
                  <a href="#demo">{t('landing.hero.ctaPrimary')}</a>
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* HERO — one claim, one line, one action; the hub shows where the knowledge goes */}
      <section className="relative">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,hsl(var(--primary)/0.10),transparent_55%)]" />
        <div className={`${SECTION} grid grid-cols-1 gap-12 py-14 sm:py-20 lg:grid-cols-12 lg:items-center lg:gap-10 lg:py-24`}>
          <div className="lg:col-span-7">
            {/* One h1: the searched phrase (eyebrow) leads, the claim follows — same look as before */}
            <h1>
            <span className="landing-enter block">
              <MiniTitle as="span" className="mb-7 block text-accent">{t('landing.hero.eyebrow')}</MiniTitle>
            </span>
            <Display as="span" className="block text-balance leading-[1.04] sm:text-6xl lg:text-[3.4rem] xl:text-[4rem]">
              <span className="landing-enter block" style={{ animationDelay: '80ms' }}>
                {t('landing.hero.titleLine1')}{' '}
                <span className="relative inline-block whitespace-nowrap">
                  {t('landing.hero.titleMark')}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 420 14"
                    className="pointer-events-none absolute -bottom-1 left-0 h-3 w-full text-destructive/80 lg:-bottom-2 lg:h-4"
                    fill="none"
                    preserveAspectRatio="none"
                  >
                    <path
                      className="landing-underline"
                      d="M3 10 C 70 2, 140 2, 210 7 S 350 12, 417 4"
                      stroke="currentColor"
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </span>
            </Display>
            </h1>
            <p
              className="landing-enter mt-5 max-w-xl font-display text-2xl italic leading-snug text-accent sm:text-3xl"
              style={{ animationDelay: '220ms' }}
            >
              {t('landing.hero.titleAccent')}
            </p>
            {/* Three short benefits instead of paragraphs: the demo beside carries the rest */}
            <ul className="landing-enter mt-8 flex max-w-xl flex-col gap-2.5" style={{ animationDelay: '360ms' }}>
              {HERO_BULLETS.map((b) => (
                <li key={b} className="flex items-start gap-2.5 text-base leading-snug text-foreground/85 sm:text-lg">
                  <Check className="mt-1 size-4 shrink-0 text-primary" aria-hidden="true" />
                  {t(`landing.hero.bullets.${b}`)}
                </li>
              ))}
            </ul>
            <div className="landing-enter mt-9" style={{ animationDelay: '420ms' }}>
              {isAuthed ? (
                <Button asChild variant="pill" size="pill">
                  <Link href={appHref}>
                    {t('landing.nav.openApp')} <ArrowUpRight className="size-4" />
                  </Link>
                </Button>
              ) : (
                <HeroAccessForm detailsHref="#demo" />
              )}
              <p className="mt-5 flex items-start gap-2 text-sm font-medium text-foreground/80">
                <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" aria-hidden="true" />
                {t('landing.hero.freeBadge')}
              </p>
              <a
                href="#differentiator"
                className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-accent underline-offset-4 hover:underline"
              >
                {t('landing.hero.ctaDemo')} <ArrowRight className="size-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="landing-enter lg:col-span-5" style={{ animationDelay: '300ms' }}>
            <HeroChatDemo />
          </div>
        </div>
      </section>

      {/* One story: the 12-weeks-vs-seconds race and how it works, the proof, the fields,
          security in brief, prices. Platform and interfaces live on /documents and /connect. */}
      <DifferentiatorSection />

      <ProofSection />

      <VerticalsSection />

      <SecuritySection summary />

      <TiersSection requestAccessHref={requestAccessHref} />

      {INTEGRATIONS_ENABLED && (
        <section id="integrations" className="border-t border-border">
          <div className={`${SECTION} py-24`}>
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
              <Reveal className="lg:col-span-5">
                <MiniTitle className="mb-6">{t('landing.integrations.eyebrow')}</MiniTitle>
                <H2 className="max-w-md text-balance text-4xl not-italic leading-tight sm:text-5xl">
                  {t('landing.integrations.title')}
                </H2>
                <p className="mt-6 max-w-md text-base leading-relaxed text-muted-foreground">
                  {t('landing.integrations.body')}
                </p>
              </Reveal>
              <Reveal delay={140} className="lg:col-span-7">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                  {INTEGRATION_KEYS.map((slot) => (
                    <article key={slot} className="landing-card p-7">
                      <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                        {t(`landing.integrations.items.${slot}.eyebrow`)}
                      </span>
                      <h3 className="mt-3 font-display text-xl leading-snug">
                        {t(`landing.integrations.items.${slot}.title`)}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                        {t(`landing.integrations.items.${slot}.body`)}
                      </p>
                    </article>
                  ))}
                </div>
              </Reveal>
            </div>
          </div>
        </section>
      )}

      {/* CONTACT — access for a person, a quote for a company: one section, two tabs */}
      <ContactSection />

      {/* FAQ */}
      <FaqSection />

      {/* CTA */}
      <section className="relative border-t border-border bg-card/60">
        <div className={`${SECTION} py-24 lg:py-28`}>
          <Reveal className="mx-auto flex max-w-3xl flex-col items-center gap-6 text-center">
            <MiniTitle>{t('landing.cta.eyebrow')}</MiniTitle>
            <Display as="p" className="text-balance leading-[1.04]">{t('landing.cta.title')}</Display>
            <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
              {t('landing.cta.lede')}
            </p>
          </Reveal>
          <Reveal delay={140} className="mt-10 flex flex-col items-center gap-5">
            <div className="flex flex-wrap justify-center gap-3">
              <Button asChild variant="pill" size="pill">
                <Link href={requestAccessHref}>
                  {isAuthed ? t('landing.nav.openApp') : t('landing.cta.primary')}
                  <ArrowUpRight className="size-4" />
                </Link>
              </Button>
            </div>
            {!isAuthed && (
              <Link href={signinHref} className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
                {t('landing.cta.secondary')}
              </Link>
            )}
            <a
              href={supportHref}
              className="inline-flex items-center gap-1.5 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              <Mail className="size-3.5" />
              {t('landing.footer.support.label')} · {supportEmail}
            </a>
          </Reveal>
        </div>
      </section>

      <LandingFooter
        locale={locale}
        isAuthed={isAuthed}
        appHref={appHref}
        signinHref={signinHref}
      />

      {!isAuthed && <StickyCta href="#demo" />}
    </main>
  );
}
