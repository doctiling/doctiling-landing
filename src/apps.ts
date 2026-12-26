/**
 * The published Doctiling mobile app, one entry per store. One list feeds the store buttons, the
 * search, the JSON-LD (./seo) and llms.txt, so a new store is added in one place. Only live
 * listings go here (both checked on 2026-12-26). Kept apart from ./seo so client components do not
 * pull the SEO module into their bundle.
 */
export interface StoreApp {
  readonly key: 'appStore' | 'googlePlay';
  /** Store name: a brand, the same in every language. */
  readonly label: string;
  readonly os: 'iOS' | 'Android';
  /** No country in the address: each store opens the visitor's own storefront. */
  readonly url: string;
}

export const STORE_APPS: readonly StoreApp[] = [
  { key: 'appStore', label: 'App Store', os: 'iOS', url: 'https://apps.apple.com/app/id6842222743' },
  {
    key: 'googlePlay',
    label: 'Google Play',
    os: 'Android',
    url: 'https://play.google.com/store/apps/details?id=app.velyne.doctiling',
  },
];

/** Section of the home that presents the app: `/{locale}/landing#mobile-app`. */
export const MOBILE_APP_ID = 'mobile-app';
