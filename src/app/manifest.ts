import type { MetadataRoute } from 'next';
import { SITE_NAME } from '@/lib/seo';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE_NAME} — prerequisite and GPA planner`,
    short_name: SITE_NAME,
    description: 'Track prerequisites, calculate your GPA and plan your path to your program.',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#0b0b0b',
    icons: [{ src: '/apple-icon.png', sizes: '1024x1024', type: 'image/png' }],
  };
}
