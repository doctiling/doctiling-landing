'use client';

import { useEffect, useState } from 'react';
import {
  PiggyBank,
  CircleHelp,
  CreditCard,
  Files,
  Gauge,
  Gift,
  Languages,
  Lock,
  Plug,
  Quote,
  Smartphone,
  Tag,
  Workflow,
  type LucideIcon,
} from 'lucide-react';
import { useLandingText } from '../host';
import { H2, MiniTitle } from '@doctiling/ui/atoms/typography';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@doctiling/ui/molecules/accordion';
import { Reveal } from './Reveal';
import { FAQ_KEYS } from './faq-keys';

const ICONS: Record<(typeof FAQ_KEYS)[number], LucideIcon> = {
  grounded: Quote,
  what: CircleHelp,
  dms: Files,
  rag: Workflow,
  privacy: Lock,
  free: Gift,
  pricing: Tag,
  queries: Gauge,
  unusedAi: PiggyBank,
  billing: CreditCard,
  mcp: Plug,
  app: Smartphone,
  langs: Languages,
};

export function FaqSection() {
  const { t } = useLandingText();
  // A search hit links `/faq#<key>`: that answer opens on arrival (doctiling-landing#43).
  const [open, setOpen] = useState('');
  useEffect(() => {
    const key = window.location.hash.slice(1);
    if ((FAQ_KEYS as readonly string[]).includes(key)) setOpen(key);
  }, []);
  return (
    <section id="faq" className="border-t border-border">
      <div className="mx-auto max-w-7xl px-6 py-24 lg:px-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-4">
            <MiniTitle className="mb-6">{t('landing.faq.eyebrow')}</MiniTitle>
            <H2 className="text-balance text-4xl not-italic leading-tight sm:text-5xl">
              {t('landing.faq.title')}
            </H2>
          </Reveal>
          <Reveal className="lg:col-span-8" delay={120}>
            <Accordion type="single" collapsible value={open} onValueChange={setOpen} className="landing-card w-full divide-y divide-border px-6 sm:px-8">
              {FAQ_KEYS.map((key) => {
                const Icon = ICONS[key];
                return (
                <AccordionItem key={key} id={key} value={key} className="scroll-mt-24 border-0">
                  <AccordionTrigger className="gap-4 py-5 text-left font-display text-lg font-normal leading-snug hover:no-underline hover:text-accent">
                    <span className="flex items-center gap-3">
                      <Icon className="size-[1.1rem] shrink-0 text-primary" aria-hidden="true" />
                      {t(`landing.faq.items.${key}.q`)}
                    </span>
                  </AccordionTrigger>
                  <AccordionContent className="max-w-2xl pb-6 text-sm leading-relaxed text-muted-foreground">
                    {t(`landing.faq.items.${key}.a`)}
                  </AccordionContent>
                </AccordionItem>
                );
              })}
            </Accordion>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
