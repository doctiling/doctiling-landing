'use client';

import { EyeOff, FileCheck2, FileSignature, KeyRound, Scale, ScrollText, Server, ShieldCheck, UserRoundCheck } from 'lucide-react';
import { useLandingHost } from '../host';
import { H2, MiniTitle } from '@doctiling/ui/atoms/typography';
import { Reveal } from './Reveal';

// The frameworks row of the trust center, summarized: states from the same closed
// vocabulary as the product's /security page, never a number and never a seal —
// the numbers live there, computed from the security profile.
export const FRAMEWORKS = [
  { key: 'nist', statuses: ['selfAssessed'], Icon: ShieldCheck },
  { key: 'iso27001', statuses: ['mappingPublished', 'notCertified'], Icon: FileCheck2 },
  { key: 'privacy', statuses: ['inForce'], Icon: UserRoundCheck },
  { key: 'dpa', statuses: ['inForce'], Icon: FileSignature },
] as const;

const SECURITY_ITEMS = [
  { key: 'access', Icon: KeyRound },
  { key: 'privacy', Icon: EyeOff },
  { key: 'guardrails', Icon: ShieldCheck },
  { key: 'deploy', Icon: Server },
] as const;

// The home page's version: four plain benefits and the way to the trust center. The
// framework states (self-assessed, not certified) live on /connect and the trust center,
// where whoever reviews security reads them in full.
const SUMMARY_ITEMS = [
  { key: 'access', Icon: KeyRound },
  { key: 'privacy', Icon: EyeOff },
  { key: 'audit', Icon: ScrollText },
  { key: 'law', Icon: Scale },
] as const;

export function SecuritySection({ summary = false }: { summary?: boolean }) {
  const { t, href } = useLandingHost();

  if (summary) {
    return (
      <section id="security" className="border-t border-border bg-card/60">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-6 lg:px-10">
          <Reveal className="flex max-w-3xl flex-col gap-4">
            <MiniTitle>{t('landing.security.eyebrow')}</MiniTitle>
            <H2 className="text-balance text-4xl not-italic leading-tight sm:text-5xl">{t('landing.security.title')}</H2>
          </Reveal>
          <Reveal delay={120}>
            <ul className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {SUMMARY_ITEMS.map(({ key, Icon }) => (
                <li key={key} data-testid="security-benefit" className="flex flex-col gap-3">
                  <span className="grid size-10 place-items-center rounded-full bg-accent text-accent-foreground">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <h3 className="font-display text-xl leading-snug">{t(`landing.security.summary.${key}.title`)}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{t(`landing.security.summary.${key}.body`)}</p>
                </li>
              ))}
            </ul>
            <a href={href('security')} className="mt-10 inline-block text-sm font-medium text-accent underline-offset-4 hover:underline">
              {t('landing.security.trustCenter')} →
            </a>
          </Reveal>
        </div>
      </section>
    );
  }

  return (
    <section id="security" className="border-t border-border bg-card/60">
      <div className="mx-auto max-w-7xl px-6 py-24 lg:px-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5">
            <MiniTitle className="mb-6">{t('landing.security.eyebrow')}</MiniTitle>
            <H2 className="text-balance text-4xl not-italic leading-tight sm:text-5xl">
              {t('landing.security.title')}
            </H2>
            <p className="mt-6 max-w-md text-base leading-relaxed text-muted-foreground">
              {t('landing.security.lede')}
            </p>
          </Reveal>
          <Reveal delay={140} className="lg:col-span-7">
            <div className="grid grid-cols-1 gap-px bg-border sm:grid-cols-2">
              {SECURITY_ITEMS.map(({ key, Icon }) => (
                <article key={key} className="flex flex-col gap-4 bg-card p-7">
                  <Icon className="size-5 text-accent" aria-hidden="true" />
                  <h3 className="font-display text-xl leading-snug">
                    {t(`landing.security.items.${key}.title`)}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {t(`landing.security.items.${key}.body`)}
                  </p>
                </article>
              ))}
            </div>
          </Reveal>
        </div>
        <Reveal delay={200} className="mt-16">
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {FRAMEWORKS.map(({ key, statuses, Icon }) => (
              <li key={key} className="flex flex-col gap-3 border border-border bg-card p-5" data-testid="framework">
                <Icon className="size-5 text-accent" aria-hidden="true" />
                <p className="text-sm font-medium">{t(`landing.security.frameworks.${key}`)}</p>
                <p className="text-xs leading-relaxed text-muted-foreground">{t(`landing.security.frameworkNotes.${key}`)}</p>
                <div className="flex flex-wrap gap-2">
                  {statuses.map((s) => (
                    <span key={s} className="border border-border px-2 py-0.5 text-[11px] uppercase tracking-widest text-muted-foreground">
                      {t(`landing.security.statuses.${s}`)}
                    </span>
                  ))}
                </div>
              </li>
            ))}
          </ul>
          <a href={href('security')} className="mt-6 inline-block text-sm underline-offset-4 hover:underline">
            {t('landing.security.trustCenter')} →
          </a>
        </Reveal>
      </div>
    </section>
  );
}
