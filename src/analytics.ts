// Measurement surface of the landing: event names, the consent model and the
// one function every section calls. Vendor-neutral on purpose — events go to
// `window.dataLayer` in the gtag command shape, which a Google tag, a Tag
// Manager container or any dataLayer consumer the host loads can read. A host
// that measures elsewhere passes its own `track` through `LandingHost`.

/** GA4 recommended names where one exists (`generate_lead`), our own otherwise. */
export const LANDING_EVENTS = {
  /** A lead reached the host: hero email capture or the full demo form. */
  lead: 'generate_lead',
  /** A click towards the product (sign in / open the app) or any `data-analytics` element. */
  ctaClick: 'cta_click',
  /** The visitor pressed play on the demo video. */
  videoPlay: 'video_play',
  /** A self-host install command was copied. */
  selfHostCopy: 'self_host_copy',
  /** A link to Doctiling Academy (spec landing 010); `placement` says where it was. */
  academyClick: 'academy_click',
} as const;

export type LandingEventName = (typeof LANDING_EVENTS)[keyof typeof LANDING_EVENTS];
export type LandingEventParams = Record<string, string | number | boolean | undefined>;
export type LandingTrackFn = (event: LandingEventName, params?: LandingEventParams) => void;

type ConsentValue = 'granted' | 'denied';
export interface ConsentState {
  ad_storage: ConsentValue;
  ad_user_data: ConsentValue;
  ad_personalization: ConsentValue;
  analytics_storage: ConsentValue;
}

/** Legacy v0.6.0 store (localStorage, one origin only); still read once and migrated to the cookie. */
export const CONSENT_STORAGE_KEY = 'doctiling.consent.v1';
/**
 * The visitor's choice, shared by every subdomain (landing on www, the app on
 * studio): a first-party cookie, value `accepted` | `rejected`, set on the
 * parent domain when the host passes one. This name and format are a contract:
 * the studio reads and writes the same cookie so the banner shows only once.
 */
export const CONSENT_COOKIE = 'doctiling_consent';
export const CONSENT_COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // 12 months
export type ConsentChoice = 'accepted' | 'rejected';


export function consentFor(choice: ConsentChoice): ConsentState {
  const v: ConsentValue = choice === 'accepted' ? 'granted' : 'denied';
  return { ad_storage: v, ad_user_data: v, ad_personalization: v, analytics_storage: v };
}

type DataLayerWindow = Window & { dataLayer?: unknown[] };

/** `gtag(...)` without loading anything: pushes the command for whichever tag reads the dataLayer. */
// A plain `function` (not an arrow) because gtag consumers expect the
// `arguments` object pushed, not an array.
export function gtag(..._args: unknown[]): void {
  if (typeof window === 'undefined') return;
  const w = window as DataLayerWindow;
  w.dataLayer = w.dataLayer ?? [];
  // eslint-disable-next-line prefer-rest-params
  w.dataLayer.push(arguments);
}

/** Default `track`: a GA4 event through the dataLayer; never throws, never runs on the server. */
export const dataLayerTrack: LandingTrackFn = (event, params) => {
  try {
    const clean = Object.fromEntries(Object.entries(params ?? {}).filter(([, v]) => v !== undefined));
    gtag('event', event, clean);
  } catch {
    // Measurement must never break the page.
  }
};

const isChoice = (v: unknown): v is ConsentChoice => v === 'accepted' || v === 'rejected';

function readCookie(): string | null {
  const m = document.cookie.match(new RegExp(`(?:^|;\\s*)${CONSENT_COOKIE}=([^;]*)`));
  return m ? decodeURIComponent(m[1]) : null;
}

function writeCookie(choice: ConsentChoice, domain?: string): void {
  const parts = [
    `${CONSENT_COOKIE}=${choice}`,
    'Path=/',
    `Max-Age=${CONSENT_COOKIE_MAX_AGE}`,
    'SameSite=Lax',
  ];
  if (domain) parts.push(`Domain=${domain}`);
  if (window.location.protocol === 'https:') parts.push('Secure');
  document.cookie = parts.join('; ');
}

/** The stored choice: the shared cookie first, then the v0.6.0 localStorage key (migrated on read). */
export function readConsentChoice(cookieDomain?: string): ConsentChoice | null {
  try {
    const fromCookie = readCookie();
    if (isChoice(fromCookie)) return fromCookie;
    const legacy = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (isChoice(legacy)) {
      writeCookie(legacy, cookieDomain);
      // Drop the legacy key so it cannot resurrect the choice once the cookie expires.
      window.localStorage.removeItem(CONSENT_STORAGE_KEY);
      return legacy;
    }
  } catch {
    // Blocked storage: ask again.
  }
  return null;
}

export function saveConsentChoice(choice: ConsentChoice, cookieDomain?: string): void {
  try {
    writeCookie(choice, cookieDomain);
  } catch {
    // Blocked cookies: the choice still applies to this page view.
  }
  gtag('consent', 'update', consentFor(choice));
}

/**
 * Inline script for the <head>, before the tag loads: Consent Mode v2 defaults
 * and the stored choice, so the very first hit already respects it.
 */
export function consentBootstrapScript(): string {
  // Opt-in everywhere: analytics and ads stay denied, in every region, until
  // the visitor accepts (prior authorization, Ley 1581; GDPR in the EEA). No
  // url_passthrough: no ad click data travels without consent either.
  const denied = consentFor('rejected');
  return [
    'window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}',
    `gtag('consent','default',${JSON.stringify({ ...denied, wait_for_update: 500 })});`,
    "gtag('set','ads_data_redaction',true);",
    `try{var m=document.cookie.match(/(?:^|;\\s*)${CONSENT_COOKIE}=([^;]*)/);var c=m?m[1]:localStorage.getItem(${JSON.stringify(CONSENT_STORAGE_KEY)});`,
    `if(c==='accepted')gtag('consent','update',${JSON.stringify(consentFor('accepted'))});`,
    `else if(c==='rejected')gtag('consent','update',${JSON.stringify(denied)});}catch(e){}`,
    "gtag('js',new Date());",
  ].join('');
}

/** Classifies a clicked link into a CTA name, or null when it is not one we measure. */
export function ctaFromHref(href: string): string | null {
  let path: string;
  try {
    path = new URL(href, 'https://x.invalid').pathname;
  } catch {
    return null;
  }
  if (/^\/(en|es)\/signin(\/|$)/.test(path)) return 'signin';
  if (/^\/(en|es)\/kb(\/|$)/.test(path)) return 'open_app';
  if (/\.(pdf|pptx?)$/i.test(path)) return 'download';
  return null;
}
