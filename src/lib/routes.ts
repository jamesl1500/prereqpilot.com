/**
 * Which paths need a signed-in user.
 *
 * Pages are public unless listed, so marketing and SEO pages can't be hidden by
 * accident. API routes are the reverse: private unless listed.
 */
export const PROTECTED_PAGES = [
  '/dashboard',
  '/settings',
  '/classes',
  '/programs',
  '/scenarios',
  '/transcript',
  '/browse-programs',
  '/institutions',
  '/plans',
  '/roadmap',
  '/applications',
  '/reset-password',
] as const;

const PUBLIC_INSTITUTION_PAGES = ['/institution/signup'];

const PUBLIC_APIS = ['/api/contact', '/api/health', '/api/institution/register', '/api/auth'];

/** True for the path itself and anything nested under it, not mere prefixes. */
export function isUnder(path: string, base: string): boolean {
  return path === base || path.startsWith(`${base}/`);
}

export function isApiPath(path: string): boolean {
  return isUnder(path, '/api');
}

export function requiresAuth(path: string): boolean {
  if (isApiPath(path)) return !PUBLIC_APIS.some((base) => isUnder(path, base));
  if (isUnder(path, '/institution')) {
    return !PUBLIC_INSTITUTION_PAGES.some((base) => isUnder(path, base));
  }
  return PROTECTED_PAGES.some((base) => isUnder(path, base));
}
