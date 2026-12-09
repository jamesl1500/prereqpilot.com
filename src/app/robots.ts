import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo';
import { PROTECTED_PAGES } from '@/lib/routes';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        // "$" and "/" forms stop "/plans" from also matching unrelated paths.
        disallow: [
          ...PROTECTED_PAGES.flatMap((path) => [`${path}$`, `${path}/`]),
          '/institution/',
          '/api/',
          '/auth/',
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
