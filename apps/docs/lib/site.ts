/** Absolute base URL of the deployed docs site, without a trailing slash. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://imbanagibator.github.io/kern-datepicker'
).replace(/\/$/, '');
