'use client';

import { useLandingText } from '../host';
import { SubPageShell } from './SubPageShell';
import { FaqSection } from './FaqSection';

// /faq (doctiling-landing#43): the questions, also reachable from the home search.
export default function FaqPageClient() {
  const { t, locale } = useLandingText();
  return (
    <SubPageShell
      eyebrow={t('faqPage.hero.eyebrow')}
      title={t('faqPage.hero.title')}
      lede={t('faqPage.hero.lede')}
      siblings={[
        { href: `/${locale}/pricing`, label: t('landing.nav.links.pricing') },
        { href: `/${locale}/enterprise`, label: t('landing.nav.links.enterprise') },
      ]}
    >
      <FaqSection />
    </SubPageShell>
  );
}
