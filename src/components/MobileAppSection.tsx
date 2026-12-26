'use client';

import { Camera, FileUp, MessageSquareQuote, Mic } from 'lucide-react';
import { H2, MiniTitle } from '@doctiling/ui/atoms/typography';
import { useLandingText } from '../host';
import { MOBILE_APP_ID } from '../apps';
import { Reveal } from './Reveal';
import { StoreLinks } from './StoreLinks';

const FEATURES = [
  { key: 'ask', Icon: MessageSquareQuote },
  { key: 'notes', Icon: Mic },
  { key: 'photo', Icon: Camera },
  { key: 'upload', Icon: FileUp },
] as const;

const PHONE = 'overflow-hidden rounded-[2rem] border-[7px] border-[#141a21] bg-[#141a21] shadow-2xl';

// The published app (App Store and Google Play). The captures are the store listing's own
// (doctiling-mobile docs/capturas), taken on a fictional account.
export function MobileAppSection() {
  const { t, locale } = useLandingText();
  return (
    <section id={MOBILE_APP_ID} className="scroll-mt-16 border-t border-border bg-card/60">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-14 px-5 py-20 sm:px-6 sm:py-24 lg:grid-cols-2 lg:gap-16 lg:px-10">
        <Reveal className="flex flex-col gap-5">
          <MiniTitle>{t('landing.apps.eyebrow')}</MiniTitle>
          <H2 className="text-balance text-4xl not-italic leading-tight sm:text-5xl">{t('landing.apps.title')}</H2>
          <p className="max-w-xl text-base leading-relaxed text-muted-foreground">{t('landing.apps.lede')}</p>
          <ul className="mt-2 grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2">
            {FEATURES.map(({ key, Icon }) => (
              <li key={key} className="flex gap-3 text-sm leading-relaxed text-foreground/85">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/15 text-accent">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                {t(`landing.apps.features.${key}`)}
              </li>
            ))}
          </ul>
          <StoreLinks className="mt-3" />
          <p className="text-xs text-muted-foreground">{t('landing.apps.note')}</p>
        </Reveal>
        <Reveal delay={120} className="flex items-start justify-center gap-4 sm:gap-6">
          {(['chat', 'home'] as const).map((shot) => (
            <div key={shot} className={`${PHONE} w-1/2 max-w-[15rem] ${shot === 'home' ? 'mt-12' : ''}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/screenshots/app-${shot}-${locale}.webp`}
                alt={t(`landing.apps.${shot}Alt`)}
                width={540}
                height={1200}
                loading="lazy"
                className="block h-auto w-full rounded-[1.5rem]"
              />
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
