'use client';

import { cn } from '@doctiling/ui/cn';
import { useLandingText } from '../host';
import { SOCIAL_PROFILES } from '../social';
import { BrandIcon } from './BrandIcon';

/** The brand's profiles as icon buttons; the network's name is the accessible name and the tooltip. */
export function SocialLinks({ className }: { className?: string }) {
  const { t } = useLandingText();
  return (
    <ul aria-label={t('landing.footer.social')} className={cn('flex items-center gap-2', className)}>
      {SOCIAL_PROFILES.map(({ icon, label, url }) => (
        <li key={url}>
          <a
            href={url}
            target="_blank"
            rel="me noopener noreferrer"
            aria-label={label}
            title={label}
            data-analytics={`social_${icon}`}
            className="inline-flex size-10 items-center justify-center rounded-full border border-border bg-card text-foreground/75 transition-colors hover:border-primary hover:text-foreground"
          >
            <BrandIcon name={icon} className="size-4" />
          </a>
        </li>
      ))}
    </ul>
  );
}
