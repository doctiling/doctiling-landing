'use client';

import { useLandingText } from '../host';
import { SubPageShell } from './SubPageShell';
import { SecuritySection } from './SecuritySection';
import { VerticalsSection } from './VerticalsSection';
import { ContactSection } from './ContactSection';

// /enterprise (doctiling-landing#43): security and governance in full, the fields we serve
// and the quote form — what a company reads before asking for its own space.
export default function EnterprisePageClient() {
  const { t, locale } = useLandingText();
  return (
    <SubPageShell
      eyebrow={t('enterprisePage.hero.eyebrow')}
      title={t('enterprisePage.hero.title')}
      lede={t('enterprisePage.hero.lede')}
      siblings={[
        { href: `/${locale}/pricing`, label: t('landing.nav.links.pricing') },
        { href: `/${locale}/connect`, label: t('landing.nav.links.connect') },
      ]}
    >
      <SecuritySection />
      <VerticalsSection />
      <ContactSection initialTab="quote" />
    </SubPageShell>
  );
}
