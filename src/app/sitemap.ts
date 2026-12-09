import type { MetadataRoute } from 'next';
import { createClient } from '@/lib/supabase/server';
import { absoluteUrl } from '@/lib/seo';
import { CONTENT_REVIEWED, PATHWAYS } from '@/content/pathways';
import { TOOLS } from '@/content/tools';
import { GUIDES } from '@/content/guides';

type Entry = MetadataRoute.Sitemap[number];

// lastModified is only given where it is known; a value that changes on every
// request teaches crawlers to ignore it.
const page = (path: string, priority: number, lastModified?: string): Entry => ({
  url: absoluteUrl(path),
  priority,
  ...(lastModified && { lastModified }),
});

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = await createClient();
  const { data: programs } = await supabase
    .from('program_requirements')
    .select('id')
    .eq('is_official', true)
    .eq('is_published', true)
    .limit(1000);

  return [
    page('/', 1),
    page('/features', 0.9),
    page('/demo', 0.8),
    page('/tools', 0.9, CONTENT_REVIEWED),
    ...TOOLS.map((tool) => page(`/tools/${tool.slug}`, 0.9, CONTENT_REVIEWED)),
    page('/pathways', 0.8, CONTENT_REVIEWED),
    ...PATHWAYS.map((pathway) => page(`/pathways/${pathway.slug}`, 0.8, CONTENT_REVIEWED)),
    page('/guides', 0.7, CONTENT_REVIEWED),
    ...GUIDES.map((guide) => page(`/guides/${guide.slug}`, 0.7, guide.updated)),
    page('/faq', 0.6, CONTENT_REVIEWED),
    page('/explore-programs', 0.8),
    ...(programs || []).map((p) => page(`/explore-programs/${p.id}`, 0.6)),
    page('/forinstitutions', 0.6),
    page('/about', 0.5),
    page('/help', 0.5),
    page('/contact', 0.4),
    page('/privacy', 0.2),
    page('/terms', 0.2),
  ];
}
