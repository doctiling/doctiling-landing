'use client';

import { useLandingHost } from '../host';
import { SubPageShell } from './SubPageShell';
import { TiersSection } from './TiersSection';
import { UnusedAiSection } from './UnusedAiSection';
import { TopUpsSection } from './TopUpsSection';
import { PricingFinePrint } from './PricingFinePrint';
import { ContactSection } from './ContactSection';

// /pricing: the plans (moved off the home, doctiling-landing#43), how the plan's monthly AI
// balance works, what comes off when it is not used, the top-ups that extend it, the fine print, and the form to ask for more
// free credit or a company quote.
export default function PricingPage() {
  const { t, locale, isAuthenticated, href } = useLandingHost();
  const startHref = isAuthenticated ? href('app') : href('signin');

  return (
    <SubPageShell
      eyebrow={t('pricingPage.hero.eyebrow')}
      title={t('pricingPage.hero.title')}
      lede={t('pricingPage.hero.lede')}
      siblings={[
        { href: `/${locale}/enterprise`, label: t('landing.nav.links.enterprise') },
        { href: `/${locale}/faq`, label: t('landing.nav.links.faq') },
      ]}
    >
      <TiersSection requestAccessHref={startHref} />
      <UnusedAiSection />
      <TopUpsSection />
      <PricingFinePrint />
      <ContactSection />
    </SubPageShell>
  );
}
