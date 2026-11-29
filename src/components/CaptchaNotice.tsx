'use client';

import { useLandingHost } from '../host';

// The reCAPTCHA badge is hidden (styles.css: it covered the sticky CTA); Google allows
// that only when each protected form states it in text, with both links. Shown only
// where the host actually runs reCAPTCHA.
export function CaptchaNotice({ className = '' }: { className?: string }) {
  const { t, recaptchaSiteKey } = useLandingHost();
  if (!recaptchaSiteKey) return null;
  const link = 'underline underline-offset-2 hover:text-foreground';
  return (
    <p data-captcha-notice className={`text-[11px] leading-relaxed text-muted-foreground ${className}`}>
      {t('landing.captcha.before')}
      <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className={link}>
        {t('landing.captcha.privacy')}
      </a>
      {t('landing.captcha.mid')}
      <a href="https://policies.google.com/terms" target="_blank" rel="noopener noreferrer" className={link}>
        {t('landing.captcha.terms')}
      </a>
      {t('landing.captcha.after')}
    </p>
  );
}
