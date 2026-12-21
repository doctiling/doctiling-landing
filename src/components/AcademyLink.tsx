'use client';

import type { ReactNode } from 'react';
import { useLandingHost } from '../host';
import { LANDING_EVENTS } from '../analytics';
import { academyHref, type AcademyPlacement } from '../academy';

/**
 * A link to Doctiling Academy (spec landing 010): opens in a new tab, keeps the link followable
 * (no `nofollow`: www vouches for the academy), tags the visit with UTM and reports `academy_click`.
 * Renders nothing when the host passes no `academyUrl` — another edition does not show the academy.
 */
export function AcademyLink({
  path = '',
  placement,
  className,
  children,
}: {
  path?: string;
  placement: AcademyPlacement;
  className?: string;
  children: ReactNode;
}) {
  const { academyUrl, track } = useLandingHost();
  if (!academyUrl) return null;
  return (
    <a
      href={academyHref(academyUrl, path, placement)}
      target="_blank"
      rel="noopener"
      className={className}
      onClick={() => track(LANDING_EVENTS.academyClick, { placement })}
    >
      {children}
    </a>
  );
}
