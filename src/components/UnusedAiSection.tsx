'use client';

import { CircleSlash, Contrast, Sparkles } from 'lucide-react';
import { useLandingText } from '../host';
import { Reveal } from './Reveal';

// The benefit for unused AI (doctiling-billing spec 021, owner 2026-12-29): 30 % of the AI balance nobody used comes
// off the next charge. Shares of the balance and never amounts: the prices in pesos move every month.
const CASES = [
  { key: 'none', Icon: CircleSlash },
  { key: 'half', Icon: Contrast },
  { key: 'all', Icon: Sparkles },
] as const;

export function UnusedAiSection() {
  const { t } = useLandingText();
  return (
    <section id="unused-ai" className="scroll-mt-20 border-t border-border">
      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-6 sm:py-24 lg:px-10">
        <Reveal>
          <div className="mx-auto flex max-w-3xl flex-col items-center gap-3 text-center">
            <p className="font-mono text-[11px] uppercase tracking-widest text-accent">{t('landing.tiers.unusedAi.eyebrow')}</p>
            <h2 className="font-display text-3xl leading-tight sm:text-4xl">{t('landing.tiers.unusedAi.title')}</h2>
            <p className="text-base leading-relaxed text-muted-foreground">{t('landing.tiers.unusedAi.body')}</p>
          </div>
          <dl className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-3">
            {CASES.map(({ key, Icon }) => (
              <div key={key} data-unused={key} className="landing-card p-6 text-center">
                <dt className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                  <Icon className="size-4 text-accent" aria-hidden="true" />
                  {t(`landing.tiers.unusedAi.cases.${key}.use`)}
                </dt>
                <dd className="mt-3">
                  <span className="block font-display text-5xl tracking-tight">{t(`landing.tiers.unusedAi.cases.${key}.off`)}</span>
                  <span className="mt-2 block text-sm text-muted-foreground">{t(`landing.tiers.unusedAi.cases.${key}.note`)}</span>
                </dd>
              </div>
            ))}
          </dl>
          <p className="mx-auto mt-8 max-w-3xl text-center text-xs leading-relaxed text-muted-foreground">
            {t('landing.tiers.unusedAi.note')}
          </p>
        </Reveal>
      </div>
    </section>
  );
}
