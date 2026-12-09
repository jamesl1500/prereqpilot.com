import { requiresAuth } from '@/lib/routes';

describe('route protection', () => {
  it.each([
    '/', '/features', '/pricing', '/demo', '/tools/gpa-calculator', '/pathways/pre-pa', '/guides',
    '/explore-programs/abc', '/forinstitutions', '/institution/signup', '/about', '/login',
    '/api/contact', '/api/health', '/api/institution/register', '/api/auth/logout',
  ])('%s is public', (path) => expect(requiresAuth(path)).toBe(false));

  it.each([
    '/dashboard', '/programs', '/programs/1/edit', '/institutions', '/roadmap', '/applications',
    '/institution/dashboard', '/api/courses', '/api/ai/advisor', '/api/institutions/1',
  ])('%s requires a user', (path) => expect(requiresAuth(path)).toBe(true));
});
