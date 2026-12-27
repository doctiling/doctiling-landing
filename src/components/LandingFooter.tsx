'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { Mail } from 'lucide-react';
import { useLandingHost } from '../host';
import { COMPARE_SLUGS } from '../compare';
import { comparePath, guidePath, useCasePath } from '../routes';
import { GUIDE_SLUGS } from '../guides';
import { USE_CASE_SLUGS } from '../use-cases';
import { MOBILE_APP_SLUG } from '../apps';
import { AcademyLink } from './AcademyLink';
import { SocialLinks } from './SocialLinks';

const LINK = 'text-foreground/80 hover:text-foreground';
const LEGAL = ['privacy', 'dataProcessing', 'cookies', 'terms', 'security'] as const;

function Column({ title, children }: { title: string; children: ReactNode }) {
  return (
    <nav aria-label={title} className="flex flex-col gap-2.5 text-sm">
      <span className="font-medium text-foreground">{title}</span>
      {children}
    </nav>
  );
}

// Four short columns, one line per link. Every catalogue page stays linked here: for guides and
// comparisons it is the only link the site has to them, and without it search engines see orphans.
export function LandingFooter({
  locale,
  isAuthed,
  appHref,
  signinHref,
}: {
  locale: string;
  isAuthed: boolean;
  appHref: string;
  signinHref: string;
}) {
  const { t, href } = useLandingHost();
  const supportEmail = t('landing.footer.support.email');
  const product = [
    [`/${locale}/product`, 'landing.nav.links.how'],
    [`/${locale}/documents`, 'landing.nav.links.docTypes'],
    [`/${locale}/connect`, 'landing.nav.links.connect'],
    [`/${locale}/${MOBILE_APP_SLUG}`, 'landing.nav.links.app'],
    [`/${locale}/pricing`, 'landing.nav.links.pricing'],
    [isAuthed ? appHref : signinHref, isAuthed ? 'landing.nav.openApp' : 'landing.footer.links.signin'],
  ] as const;

  return (
    <footer id="site-footer" className="border-t border-border">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-8 gap-y-10 px-5 py-12 sm:px-6 lg:grid-cols-6 lg:px-10">
        <div className="col-span-2 flex flex-col items-start gap-4 text-sm">
          <span className="font-display text-xl">{t('landing.nav.brand')}</span>
          <a href={`mailto:${supportEmail}`} className={`inline-flex items-center gap-1.5 ${LINK}`}>
            <Mail className="size-3.5 shrink-0" aria-hidden="true" />
            {supportEmail}
          </a>
          <SocialLinks />
        </div>
        <Column title={t('landing.footer.columns.product')}>
          {product.map(([to, label]) => (
            <Link key={label} href={to} className={LINK}>
              {t(label)}
            </Link>
          ))}
        </Column>
        <Column title={t('landing.footer.columns.useCases')}>
          {USE_CASE_SLUGS.map((slug) => (
            <Link key={slug} href={`/${locale}/${useCasePath(slug)}`} className={LINK}>
              {t(`landing.footer.useCases.${slug}`)}
            </Link>
          ))}
        </Column>
        <Column title={t('landing.footer.columns.guides')}>
          {GUIDE_SLUGS.map((slug) => (
            <Link key={slug} href={`/${locale}/${guidePath(slug)}`} className={LINK}>
              {t(`landing.footer.guides.${slug}`)}
            </Link>
          ))}
          <AcademyLink placement="footer" className={LINK}>
            {t('landing.academy.name')}
          </AcademyLink>
        </Column>
        <Column title={t('landing.footer.columns.compare')}>
          {COMPARE_SLUGS.map((slug) => (
            <Link key={slug} href={`/${locale}/${comparePath(slug)}`} className={LINK}>
              {t(`landing.footer.compare.${slug}`)}
            </Link>
          ))}
        </Column>
      </div>
      <div className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-8 gap-y-3 px-5 py-5 text-xs text-muted-foreground sm:px-6 lg:px-10">
          <span>{t('landing.footer.rights', { year: new Date().getFullYear() })}</span>
          <nav aria-label={t('landing.footer.columns.legal')} className="flex flex-wrap gap-x-5 gap-y-2">
            {LEGAL.map((key) => (
              <Link key={key} href={href(key)} className="hover:text-foreground">
                {t(`landing.footer.links.${key}`)}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
