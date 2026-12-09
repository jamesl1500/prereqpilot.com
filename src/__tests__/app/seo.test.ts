/**
 * @jest-environment node
 */
import robots from '@/app/robots';
import sitemap from '@/app/sitemap';
import { GUIDES } from '@/content/guides';
import { PATHWAYS } from '@/content/pathways';
import { TOOLS } from '@/content/tools';
import { SITE_URL, pageMetadata } from '@/lib/seo';
import { PROTECTED_PAGES, requiresAuth } from '@/lib/routes';

jest.mock('@/lib/supabase/server', () => ({
  createClient: async () => {
    const query = { select: () => query, eq: () => query, limit: async () => ({ data: [{ id: 'p1' }] }) };
    return { from: () => query };
  },
}));

describe('sitemap and robots', () => {
  it('lists every public page once, on the canonical host, none of them gated', async () => {
    const urls = (await sitemap()).map((entry) => entry.url);

    expect(new Set(urls).size).toBe(urls.length);
    for (const url of urls) {
      expect(url.startsWith(SITE_URL)).toBe(true);
      expect(requiresAuth(url.slice(SITE_URL.length) || '/')).toBe(false);
    }
    for (const path of [
      ...TOOLS.map((t) => `/tools/${t.slug}`),
      ...PATHWAYS.map((p) => `/pathways/${p.slug}`),
      ...GUIDES.map((g) => `/guides/${g.slug}`),
      '/explore-programs/p1',
    ]) {
      expect(urls).toContain(`${SITE_URL}${path}`);
    }
  });

  it('keeps private pages out of search', () => {
    const rules = robots().rules;
    const disallow = (Array.isArray(rules) ? rules[0] : rules).disallow as string[];
    for (const path of PROTECTED_PAGES) expect(disallow).toContain(`${path}/`);
    expect(robots().sitemap).toBe(`${SITE_URL}/sitemap.xml`);
  });

  it('gives each page its own canonical URL', () => {
    expect(pageMetadata({ title: 't', description: 'd', path: '/faq' }).alternates?.canonical).toBe(`${SITE_URL}/faq`);
  });

  it('keeps titles and descriptions to lengths search results can show', () => {
    const pages = [
      ...TOOLS.map((t) => ({ title: t.metaTitle, description: t.description })),
      ...PATHWAYS.map((p) => ({ title: p.metaTitle, description: p.description })),
    ];
    for (const { title, description } of pages) {
      expect(title.length).toBeLessThanOrEqual(60);
      expect(description.length).toBeLessThanOrEqual(170);
    }
  });
});
