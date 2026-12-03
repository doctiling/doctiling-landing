'use client';

import { useLandingText } from '../host';
import { SubPageShell } from './SubPageShell';
import { DifferentiatorSection } from './DifferentiatorSection';
import { ProofSection } from './ProofSection';
import { HeroChatDemo } from './HeroChatDemo';

// /product (doctiling-landing#43): the story the long home used to tell — how a process
// lives in a knowledge base, and the proof that it works.
export default function ProductPageClient() {
  const { t, locale } = useLandingText();
  return (
    <SubPageShell
      eyebrow={t('productPage.hero.eyebrow')}
      title={t('productPage.hero.title')}
      lede={t('productPage.hero.lede')}
      siblings={[
        { href: `/${locale}/documents`, label: t('landing.nav.links.docTypes') },
        { href: `/${locale}/connect`, label: t('landing.nav.links.connect') },
      ]}
    >
      <section className="border-b border-border">
        <div className="mx-auto max-w-3xl px-6 py-16 lg:px-10">
          <HeroChatDemo />
        </div>
      </section>
      <DifferentiatorSection />
      <ProofSection />
    </SubPageShell>
  );
}
