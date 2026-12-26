const DEFAULT_ADMIN_HOST = 'admin.www.lodonsoft.com';
const configuredHost = (import.meta.env.VITE_ADMIN_HOST || DEFAULT_ADMIN_HOST).trim();

export const ADMIN_HOST = (() => {
  try {
    return new URL(
      configuredHost.includes('://') ? configuredHost : `https://${configuredHost}`
    ).hostname.toLowerCase();
  } catch {
    return DEFAULT_ADMIN_HOST;
  }
})();

export function isAdminRoute(): boolean {
  const hostname = window.location.hostname.toLowerCase();
  const isLocalHost = hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1';

  return (
    hostname === ADMIN_HOST ||
    hostname === DEFAULT_ADMIN_HOST ||
    (import.meta.env.DEV && isLocalHost && window.location.pathname === '/admin')
  );
}

export function getAdminHref(): string {
  const hostname = window.location.hostname.toLowerCase();
  const isLocalHost = hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1';

  return import.meta.env.DEV && isLocalHost ? '/admin' : `https://${ADMIN_HOST}`;
}

export function getPublicSiteHref(): string {
  const configuredPublic = (import.meta.env.VITE_PUBLIC_SITE_URL || '').trim();
  if (configuredPublic) {
    return configuredPublic;
  }

  const hostname = window.location.hostname.toLowerCase();
  const isLocalHost = hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1';
  if (isLocalHost) {
    return '/';
  }

  const rootDomain = hostname.replace(/^admin\.(www\.)?/, '');
  return `https://${rootDomain || 'lodonsoft.com'}`;
}
