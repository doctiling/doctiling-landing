'use client';

import { Camera, FileUp, MessageSquareQuote, Mic } from 'lucide-react';
import { useLandingText } from '../host';
import { Reveal } from './Reveal';
import { StoreLinks } from './StoreLinks';
import { SubPageShell } from './SubPageShell';

const FEATURES = [
  { key: 'ask', Icon: MessageSquareQuote },
  { key: 'notes', Icon: Mic },
  { key: 'photo', Icon: Camera },
  { key: 'upload', Icon: FileUp },
] as const;

const PHONE = 'overflow-hidden rounded-[2rem] border-[7px] border-[#141a21] bg-[#141a21] shadow-2xl';

// /mobile-app: the published app (App Store and Google Play). The captures are the store
// listing's own (doctiling-mobile docs/capturas), taken on a fictional account.
export default function MobileAppPageClient() {
  const { t, locale } = useLandingText();
  return (
    <SubPageShell
      eyebrow={t('landing.apps.eyebrow')}
      title={t('landing.apps.title')}
      lede={t('landing.apps.lede')}
      siblings={[
        { href: `/${locale}/product`, label: t('landing.nav.links.how') },
        { href: `/${locale}/connect`, label: t('landing.nav.links.connect') },
      ]}
      heroAction={
        <div className="flex flex-col gap-3">
          <StoreLinks />
          <p className="text-xs text-muted-foreground">{t('landing.apps.note')}</p>
        </div>
      }
    >
      <section id="features">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-14 px-6 py-20 lg:grid-cols-2 lg:gap-16 lg:px-10">
          <Reveal>
            <ul className="flex max-w-md flex-col gap-8">
              {FEATURES.map(({ key, Icon }) => (
                <li key={key} className="flex items-center gap-4 text-lg leading-relaxed text-foreground/85">
                  <span className="grid size-12 shrink-0 place-items-center rounded-full bg-primary/15 text-accent">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  {t(`landing.apps.features.${key}`)}
                </li>
              ))}
            </ul>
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
    </SubPageShell>
  );
}
