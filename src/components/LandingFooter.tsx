'use client';

import Link from 'next/link';
import { Mail } from 'lucide-react';
import { useLandingHost } from '../host';
import { COMPARE_SLUGS } from '../compare';
import { comparePath, guidePath, useCasePath } from '../routes';
import { GUIDE_SLUGS } from '../guides';
import { USE_CASE_SLUGS } from '../use-cases';
import { SOCIAL_PROFILES } from '../social';
import { ACADEMY_PATHWAYS } from '../academy';
import { AcademyLink } from './AcademyLink';

const LINK = 'text-foreground/80 hover:text-foreground';
const HEADING = 'text-[11px] font-semibold uppercase tracking-widest text-muted-foreground';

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
  const { t, href, academyUrl } = useLandingHost();
  const supportEmail = t('landing.footer.support.email');

  return (
    <footer id="site-footer" className="border-t border-border">
      <div className={`mx-auto grid max-w-7xl grid-cols-2 gap-10 px-5 py-14 sm:px-6 md:grid-cols-3 lg:px-10 ${
        academyUrl ? 'lg:grid-cols-8' : 'lg:grid-cols-7'
      }`}>
        <div className="col-span-2 flex flex-col gap-3 md:col-span-3 lg:col-span-1">
          <span className="font-display text-xl">{t('landing.nav.brand')}</span>
          <span className="max-w-[16rem] text-sm leading-relaxed text-muted-foreground">
            {t('landing.footer.tagline')}
          </span>
        </div>
        <nav aria-label={t('landing.footer.columns.product')} className="flex flex-col gap-2.5 text-sm">
          <span className={HEADING}>{t('landing.footer.columns.product')}</span>
          <Link href={isAuthed ? appHref : signinHref} className={LINK}>
            {isAuthed ? t('landing.nav.openApp') : t('landing.footer.links.signin')}
          </Link>
          <Link href={`/${locale}/documents`} className={LINK}>
            {t('landing.nav.links.docTypes')}
          </Link>
          <Link href={`/${locale}/connect`} className={LINK}>
            {t('landing.nav.links.connect')}
          </Link>
          <Link href={`/${locale}/verticals`} className={LINK}>
            {t('landing.nav.links.verticals')}
          </Link>
          <Link href={`/${locale}/pricing`} className={LINK}>
            {t('landing.nav.links.pricing')}
          </Link>
          <Link href={`/${locale}/product`} className={LINK}>
            {t('landing.footer.links.workflow')}
          </Link>
        </nav>
        {/* Crawlable links to every catalogue page: without them search engines see orphans */}
        <nav aria-label={t('landing.footer.columns.useCases')} className="flex flex-col gap-2.5 text-sm">
          <span className={HEADING}>{t('landing.footer.columns.useCases')}</span>
          {USE_CASE_SLUGS.map((slug) => (
            <Link key={slug} href={`/${locale}/${useCasePath(slug)}`} className={LINK}>
              {t(`landing.footer.useCases.${slug}`)}
            </Link>
          ))}
        </nav>
        <nav aria-label={t('landing.footer.columns.compare')} className="flex flex-col gap-2.5 text-sm">
          <span className={HEADING}>{t('landing.footer.columns.compare')}</span>
          {COMPARE_SLUGS.map((slug) => (
            <Link key={slug} href={`/${locale}/${comparePath(slug)}`} className={LINK}>
              {t(`comparePage.items.${slug}.h1`)}
            </Link>
          ))}
        </nav>
        <nav aria-label={t('landing.footer.columns.guides')} className="flex flex-col gap-2.5 text-sm">
          <span className={HEADING}>{t('landing.footer.columns.guides')}</span>
          {GUIDE_SLUGS.map((slug) => (
            <Link key={slug} href={`/${locale}/${guidePath(slug)}`} className={LINK}>
              {t(`guidesPage.items.${slug}.h1`)}
            </Link>
          ))}
        </nav>
        {academyUrl ? (
          /* Spec landing 010: the free academy, one step before buying. */
          <nav aria-label={t('landing.footer.columns.learn')} className="flex flex-col gap-2.5 text-sm">
            <span className={HEADING}>{t('landing.footer.columns.learn')}</span>
            <AcademyLink placement="footer" className={LINK}>
              {t('landing.academy.name')}
            </AcademyLink>
            {ACADEMY_PATHWAYS.map(({ id, title }) => (
              <AcademyLink key={id} path={`/rutas/${id}`} placement="footer" className={LINK}>
                {title}
              </AcademyLink>
            ))}
          </nav>
        ) : null}
        <nav aria-label={t('landing.footer.columns.legal')} className="flex flex-col gap-2.5 text-sm">
          <span className={HEADING}>{t('landing.footer.columns.legal')}</span>
          <Link href={href('privacy')} className={LINK}>
            {t('landing.footer.links.privacy')}
          </Link>
          <Link href={href('dataProcessing')} className={LINK}>
            {t('landing.footer.links.dataProcessing')}
          </Link>
          <Link href={href('cookies')} className={LINK}>
            {t('landing.footer.links.cookies')}
          </Link>
          <Link href={href('terms')} className={LINK}>
            {t('landing.footer.links.terms')}
          </Link>
          <Link href={href('security')} className={LINK}>
            {t('landing.footer.links.security')}
          </Link>
        </nav>
        <div className="flex flex-col gap-2.5 text-sm">
          <span className={HEADING}>{t('landing.footer.columns.contact')}</span>
          <a href={`mailto:${supportEmail}`} className={`inline-flex items-center gap-1.5 ${LINK}`}>
            <Mail className="size-3.5" />
            {supportEmail}
          </a>
          <a href={`/${locale}/pricing#demo`} className={LINK}>
            {t('landing.nav.links.demo')}
          </a>
          {SOCIAL_PROFILES.map(({ label, url }) => (
            <a key={url} href={url} target="_blank" rel="me noopener noreferrer" className={LINK}>
              {label}
            </a>
          ))}
        </div>
      </div>
      <div className="border-t border-border">
        <div className="mx-auto max-w-7xl px-5 py-5 text-xs text-muted-foreground sm:px-6 lg:px-10">
          {t('landing.footer.rights', { year: new Date().getFullYear() })}
        </div>
      </div>
    </footer>
  );
}
