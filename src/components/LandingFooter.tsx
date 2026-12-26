'use client';

import Link from 'next/link';
import { ArrowLeftRight, BookOpen, Briefcase, GraduationCap, LifeBuoy, Mail, Package, ShieldCheck, type LucideIcon } from 'lucide-react';
import { useLandingHost } from '../host';
import { COMPARE_SLUGS } from '../compare';
import { comparePath, guidePath, useCasePath } from '../routes';
import { GUIDE_SLUGS } from '../guides';
import { USE_CASE_SLUGS } from '../use-cases';
import { MOBILE_APP_ID } from '../apps';
import { ACADEMY_PATHWAYS } from '../academy';
import { AcademyLink } from './AcademyLink';
import { SocialLinks } from './SocialLinks';
import { StoreLinks } from './StoreLinks';

const LINK = 'text-foreground/80 hover:text-foreground';
const HEADING = 'inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground';

function Heading({ Icon, children }: { Icon: LucideIcon; children: string }) {
  return (
    <span className={HEADING}>
      <Icon className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
      {children}
    </span>
  );
}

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
        academyUrl ? 'lg:grid-cols-6' : 'lg:grid-cols-5'
      }`}>
        {/* Brand and contact share the first row: the email needs more width than a column has. */}
        <div className="col-span-full flex flex-wrap items-start justify-between gap-x-10 gap-y-8">
          <div className="flex flex-col gap-3">
            <span className="font-display text-xl">{t('landing.nav.brand')}</span>
            <span className="max-w-[16rem] text-sm leading-relaxed text-muted-foreground">
              {t('landing.footer.tagline')}
            </span>
          </div>
          <div className="flex flex-col gap-2.5 text-sm">
            <Heading Icon={LifeBuoy}>{t('landing.footer.columns.contact')}</Heading>
            <a href={`mailto:${supportEmail}`} className={`inline-flex items-center gap-1.5 ${LINK}`}>
              <Mail className="size-3.5 shrink-0" aria-hidden="true" />
              {supportEmail}
            </a>
            <a href={`/${locale}/pricing#demo`} className={LINK}>
              {t('landing.nav.links.demo')}
            </a>
          </div>
        </div>
        <nav aria-label={t('landing.footer.columns.product')} className="flex flex-col gap-2.5 text-sm">
          <Heading Icon={Package}>{t('landing.footer.columns.product')}</Heading>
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
          <Link href={`/${locale}/landing#${MOBILE_APP_ID}`} className={LINK}>
            {t('landing.nav.links.app')}
          </Link>
        </nav>
        {/* Crawlable links to every catalogue page: without them search engines see orphans */}
        <nav aria-label={t('landing.footer.columns.useCases')} className="flex flex-col gap-2.5 text-sm">
          <Heading Icon={Briefcase}>{t('landing.footer.columns.useCases')}</Heading>
          {USE_CASE_SLUGS.map((slug) => (
            <Link key={slug} href={`/${locale}/${useCasePath(slug)}`} className={LINK}>
              {t(`landing.footer.useCases.${slug}`)}
            </Link>
          ))}
        </nav>
        <nav aria-label={t('landing.footer.columns.compare')} className="flex flex-col gap-2.5 text-sm">
          <Heading Icon={ArrowLeftRight}>{t('landing.footer.columns.compare')}</Heading>
          {COMPARE_SLUGS.map((slug) => (
            <Link key={slug} href={`/${locale}/${comparePath(slug)}`} className={LINK}>
              {t(`comparePage.items.${slug}.h1`)}
            </Link>
          ))}
        </nav>
        <nav aria-label={t('landing.footer.columns.guides')} className="flex flex-col gap-2.5 text-sm">
          <Heading Icon={BookOpen}>{t('landing.footer.columns.guides')}</Heading>
          {GUIDE_SLUGS.map((slug) => (
            <Link key={slug} href={`/${locale}/${guidePath(slug)}`} className={LINK}>
              {t(`guidesPage.items.${slug}.h1`)}
            </Link>
          ))}
        </nav>
        {academyUrl ? (
          /* Spec landing 010: the free academy, one step before buying. */
          <nav aria-label={t('landing.footer.columns.learn')} className="flex flex-col gap-2.5 text-sm">
            <Heading Icon={GraduationCap}>{t('landing.footer.columns.learn')}</Heading>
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
          <Heading Icon={ShieldCheck}>{t('landing.footer.columns.legal')}</Heading>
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
      </div>
      <div className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-8 gap-y-4 px-5 py-5 sm:px-6 lg:px-10">
          <span className="text-xs text-muted-foreground">
            {t('landing.footer.rights', { year: new Date().getFullYear() })}
          </span>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
            <StoreLinks compact />
            <SocialLinks />
          </div>
        </div>
      </div>
    </footer>
  );
}
