export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://fe-deep.danwoo.dev';

export function siteHref(path: string) {
  return new URL(path, SITE_URL).href;
}
