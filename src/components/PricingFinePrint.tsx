'use client';

import { useLandingText } from '../host';
import { Reveal } from './Reveal';

// What the price is made of, how billing works and the fine print. They explain the
// plans but do not sell them, so they live on /pricing (the home page links here).
const PART_KEYS = ['compute', 'studio', 'info', 'ai'] as const;
const BILLING_KEYS = ['fixed', 'monthly', 'annual', 'ownAi', 'overdue', 'cancel'] as const;
// d9 (external chat) reads before d8, which closes the list: what is still being switched on.
const DISCLAIMER_KEYS = ['d1', 'd10', 'd11', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd9', 'd8'] as const;

export function PricingFinePrint() {
  const { t } = useLandingText();
  return (
    <section id="fine-print" className="scroll-mt-16 border-t border-border">
      <div className="mx-auto max-w-7xl px-5 py-24 sm:px-6 lg:px-10">
        <Reveal>
          <div className="mx-auto flex max-w-3xl flex-col items-center gap-3 text-center">
            <h2 className="font-display text-3xl leading-tight sm:text-4xl">{t('landing.tiers.parts.title')}</h2>
            <p className="text-base leading-relaxed text-muted-foreground">{t('landing.tiers.parts.body')}</p>
          </div>
          <dl className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PART_KEYS.map((part) => (
              <div key={part} className="landing-card p-6">
                <dt className="font-display text-xl leading-snug">{t(`landing.tiers.parts.items.${part}.title`)}</dt>
                <dd className="mt-2 text-sm leading-relaxed text-muted-foreground">{t(`landing.tiers.parts.items.${part}.body`)}</dd>
              </div>
            ))}
          </dl>
        </Reveal>

        <Reveal className="mt-24">
          <h2 className="text-center font-display text-3xl leading-tight sm:text-4xl">{t('landing.tiers.billing.title')}</h2>
          <dl className="mt-10 grid grid-cols-1 gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {BILLING_KEYS.map((key) => (
              <div key={key} data-billing={key} className="border-t border-border pt-5">
                <dt className="font-display text-xl leading-snug">{t(`landing.tiers.billing.items.${key}.title`)}</dt>
                <dd className="mt-2 text-sm leading-relaxed text-muted-foreground">{t(`landing.tiers.billing.items.${key}.body`)}</dd>
              </div>
            ))}
          </dl>
        </Reveal>

        <Reveal className="mx-auto mt-20 max-w-4xl">
          <h2 className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">{t('landing.tiers.disclaimers.title')}</h2>
          <ul className="mt-4 space-y-2 text-xs leading-relaxed text-muted-foreground">
            {DISCLAIMER_KEYS.map((d) => (
              <li key={d} data-disclaimer={d}>
                {t(`landing.tiers.disclaimers.items.${d}`)}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
