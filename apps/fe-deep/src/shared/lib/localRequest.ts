import { LOCAL_ALLOWED_FETCH_SITES, LOCAL_HOSTNAMES } from '@shared/config/localAi';

function isLocalHostname(hostname: string): boolean {
  return LOCAL_HOSTNAMES.some((local) => local === hostname);
}

function hostnameOf(host: string | null): string {
  if (!host) return '';
  return URL.canParse(`http://${host}`) ? new URL(`http://${host}`).hostname : '';
}

function isAllowedFetchSite(fetchSite: string | null): boolean {
  if (!fetchSite) return true;
  return LOCAL_ALLOWED_FETCH_SITES.some((site) => site === fetchSite);
}

export function isLocalRequest(request: Request): boolean {
  const isLocalUrl = isLocalHostname(new URL(request.url).hostname);
  const isLocalHost = isLocalHostname(hostnameOf(request.headers.get('host')));
  const isSameSite = isAllowedFetchSite(request.headers.get('sec-fetch-site'));
  return isLocalUrl && isLocalHost && isSameSite;
}
