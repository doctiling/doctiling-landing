'use client';

import { useState, type FormEvent } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Button } from '@doctiling/ui/atoms/button';
import { Input } from '@doctiling/ui/atoms/input';
import { Label } from '@doctiling/ui/atoms/label';
import { SimpleTooltip } from '@doctiling/ui/molecules/tooltip';
import { useLandingHost } from '../host';
import { LANDING_EVENTS } from '../analytics';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LINK =
  'text-xs uppercase tracking-widest text-muted-foreground underline-offset-4 hover:text-foreground hover:underline';

// Sign-up is open: one field takes the visitor straight to the host's sign-in
// with the address filled in, where a magic link creates the account. A plain
// GET form, so it works before hydration and leaves no lead to answer by hand.
// `form` and `page` travel with `generate_lead` so a sign-up start can be
// attributed to the page that produced it; `analytics` tags the submit as a
// named CTA. `detailsHref` points at the guided-demo form for those who want one.
export function HeroAccessForm({
  detailsHref,
  form = 'hero',
  page,
  analytics,
}: {
  detailsHref: string;
  form?: string;
  page?: string;
  analytics?: string;
}) {
  const { t, notify, track, href, isAuthenticated } = useLandingHost();
  const [email, setEmail] = useState('');

  if (isAuthenticated) {
    return (
      <Button asChild variant="pill" size="pill">
        <a href={href('app')} data-analytics={analytics}>
          {t('landing.nav.openApp')}
          <ArrowUpRight className="size-4" />
        </a>
      </Button>
    );
  }

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    if (!EMAIL_RE.test(email.trim())) {
      e.preventDefault();
      notify({ title: t('landing.demo.errors.invalid_email'), variant: 'destructive' });
      return;
    }
    track(LANDING_EVENTS.lead, { form, page, method: 'signup' });
  };

  return (
    <div className="flex w-full max-w-xl flex-col gap-2">
      <form
        method="get"
        action={href('signin')}
        onSubmit={onSubmit}
        noValidate
        className="flex w-full flex-col gap-2 sm:flex-row sm:items-end"
      >
        <div className="flex-1 space-y-1">
          <Label
            htmlFor="hero-email"
            className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground"
          >
            {t('landing.hero.access.emailLabel')}
          </Label>
          <Input
            id="hero-email"
            name="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t('landing.hero.access.emailPlaceholder')}
            className="h-12 rounded-full bg-card px-5 shadow-sm"
            autoComplete="email"
          />
        </div>
        <SimpleTooltip label={t('landing.hero.access.submitHint')}>
          <Button type="submit" variant="pill" size="pill" data-analytics={analytics}>
            {t('landing.hero.access.submit')}
            <ArrowUpRight className="size-4" />
          </Button>
        </SimpleTooltip>
      </form>
      <div className="flex flex-wrap gap-x-5 gap-y-1">
        {/* One click to the account chooser: the host's sign-in starts Google on `?provider=google`. */}
        <a
          href={`${href('signin')}?provider=google`}
          onClick={() => track(LANDING_EVENTS.lead, { form, page, method: 'google' })}
          className={LINK}
        >
          {t('landing.hero.access.google')}
        </a>
        <a href={detailsHref} className={LINK}>
          {t('landing.hero.access.details')}
        </a>
      </div>
    </div>
  );
}
