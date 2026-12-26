'use client';

import { cn } from '@doctiling/ui/cn';
import { useLandingText } from '../host';
import { STORE_APPS } from '../apps';
import { BrandIcon } from './BrandIcon';

/** The app's store buttons. `compact` is the one-line version for footers. */
export function StoreLinks({ compact = false, className }: { compact?: boolean; className?: string }) {
  const { t } = useLandingText();
  return (
    <ul className={cn('flex flex-wrap gap-3', className)}>
      {STORE_APPS.map(({ key, label, url }) => (
        <li key={key}>
          <a
            href={url}
            target="_blank"
            rel="noopener"
            aria-label={`${t(`landing.apps.stores.${key}`)} ${label}`}
            data-analytics={key === 'appStore' ? 'app_store' : 'google_play'}
            className={
              compact
                ? 'inline-flex h-10 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors hover:border-primary'
                : 'inline-flex h-14 items-center gap-3 rounded-2xl bg-foreground px-5 text-background transition-opacity hover:opacity-90'
            }
          >
            <BrandIcon name={key} className={compact ? 'size-4' : 'size-6'} />
            {compact ? (
              label
            ) : (
              <span className="flex flex-col text-left leading-tight">
                <span className="text-[11px] opacity-80">{t(`landing.apps.stores.${key}`)}</span>
                <span className="text-base font-semibold">{label}</span>
              </span>
            )}
          </a>
        </li>
      ))}
    </ul>
  );
}
